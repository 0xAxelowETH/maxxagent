import { NextRequest, NextResponse, after } from "next/server";
import { runAutonomousStockAgent } from "@/lib/agentEngine";
import { BASE_TOKENIZED_STOCKS, LiveTokenizedStock, MIN_BUY_USD } from "@/lib/tokenizedStocks";
import { GET as getStocks } from "../stocks/route";
import { getSecFundamentals, secFundamentalsPending } from "@/lib/secFundamentals";
import { getRiskStats, riskStatsPending } from "@/lib/riskStats";
import { getUnsupportedLive } from "@/lib/unsupportedStocks";
import { parseMandateSteps } from "@/lib/mandate";
import { capPromptSteps } from "@/lib/weights";
import { countUsage } from "@/lib/usage";

/**
 * Runs the rule-based stock agent over LIVE market data only.
 *
 * Input hardening:
 *  - Only the 10 supported Coinbase B20 stocks are analysed. Static metadata (score base, beta, addresses)
 *    always comes from the server; only live numbers are taken from the client, and only within sane ranges.
 *  - Prompt length, amount and risk profile are bounded; the Builder Code is always the project's own.
 *  - No server-side trade execution and no user API keys: users execute from their own wallet.
 */
export const maxDuration = 60;

const MAX_PROMPT_CHARS = 500;
const MAX_BODY_BYTES = 200_000;
const RISK = ["Conservative", "Balanced", "Aggressive"] as const;
const BUILDER_CODE = process.env.NEXT_PUBLIC_BASE_BUILDER_CODE || "bc_ewm6gcvz";

const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

/** Rebuilds the stock list from the server whitelist, merging only sane live numbers from the client. */
function sanitizeStocks(input: unknown): LiveTokenizedStock[] {
  if (!Array.isArray(input) || input.length > 50) return [];
  const byAddr = new Map<string, Record<string, unknown>>();
  for (const s of input) {
    if (s && typeof s === "object" && typeof (s as { b20Address?: unknown }).b20Address === "string") {
      byAddr.set(((s as { b20Address: string }).b20Address).toLowerCase(), s as Record<string, unknown>);
    }
  }
  const out: LiveTokenizedStock[] = [];
  for (const meta of BASE_TOKENIZED_STOCKS) {
    const c = byAddr.get(meta.b20Address.toLowerCase());
    if (!c || !inRange(c.navPrice, 0.01, 1_000_000) || !inRange(c.dexPrice24_7, 0.01, 1_000_000)) continue;
    out.push({
      ...meta, // server-side metadata wins (aiScoreBase, beta, addresses, sector…)
      navPrice: c.navPrice,
      dexPrice24_7: c.dexPrice24_7,
      weekendGapPct: inRange(c.weekendGapPct, -50, 50) ? c.weekendGapPct : 0,
      weekendSignal: "FAIR_PARITY",
      dexLiquidityUsd: inRange(c.dexLiquidityUsd, 0, 1e11) ? c.dexLiquidityUsd : undefined,
      dexPairAddress: typeof c.dexPairAddress === "string" && /^0x([0-9a-fA-F]{40}|[0-9a-fA-F]{64})$/.test(c.dexPairAddress) ? c.dexPairAddress : undefined,
      dexVolume24hUsd: inRange(c.dexVolume24hUsd, 0, 1e11) ? c.dexVolume24hUsd : undefined,
      uiMultiplier: inRange(c.uiMultiplier, 0.5, 10) ? c.uiMultiplier : meta.defaultMultiplier,
      isOracleStale: c.isOracleStale === true,
      navPriceUpdatedAt: "",
      navPriceTimestamp: 0,
      oracleAgeMinutes: inRange(c.oracleAgeMinutes, 0, 1e7) ? c.oracleAgeMinutes : -1,
      totalSupplyTokens: 0,
      totalSupplySharesUI: 0,
      onchainMarketCapUsd: 0,
      change24hPct: inRange(c.change24hPct, -100, 1000) ? c.change24hPct : 0,
      source: "base-mainnet-onchain",
    });
  }
  return out;
}

export async function POST(request: NextRequest) {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ ok: false, error: "Could not read request body." }, { status: 400 });
  }
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const promptSteps = Array.isArray(body.promptSteps)
      ? capPromptSteps(
          body.promptSteps
            .map((s) => String(s ?? "").trim().slice(0, MAX_PROMPT_CHARS))
            .filter(Boolean),
          6
        )
      : undefined;
    const rawUserPrompt = String(body.userPrompt ?? "AI and cloud compute leaders, prefer stocks trading below NAV")
      .slice(0, MAX_PROMPT_CHARS);
    const userPrompt = promptSteps && promptSteps.length > 0 ? promptSteps.join(" · ").slice(0, MAX_PROMPT_CHARS) : rawUserPrompt;
    const riskProfile = RISK.includes(body.riskProfile as (typeof RISK)[number])
      ? (body.riskProfile as (typeof RISK)[number])
      : "Balanced";
    const capitalUsd = inRange(Number(body.capitalUsd), MIN_BUY_USD, 100_000) ? Number(body.capitalUsd) : 20;

    // Always load live market data server-side (in-process call sharing the 15s cache)
    // so stale or manipulated client-supplied prices/addresses cannot affect agent scoring.
    const liveRes = await getStocks(new NextRequest(new URL("/api/stocks", request.url)));
    const liveData = liveRes.ok ? await liveRes.json() : null;
    const stocksToAnalyze = sanitizeStocks(liveData?.stocks);
    if (stocksToAnalyze.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Live market data is unavailable right now. Please retry in a moment." },
        { status: 503 }
      );
    }

    const rawWeights = body.currentWeights && typeof body.currentWeights === "object" ? (body.currentWeights as Record<string, unknown>) : {};
    const currentWeights: Record<string, number> = {};
    for (const [sym, val] of Object.entries(rawWeights)) {
      if (typeof val === "number" && Number.isFinite(val) && val >= 0 && val <= 10000) {
        currentWeights[sym] = Math.round(val);
      }
    }

    // Company figures from SEC filings and live risk from each Chainlink feed (both cached, left out if slow);
    // live Base liquidity of any unsupported Coinbase stock the request named (explains why it's left out)
    const asked = parseMandateSteps(promptSteps && promptSteps.length > 0 ? promptSteps : [userPrompt]).unavailable.flatMap((u) => (u.token ? [u.token] : []));
    const [fundamentals, risk, unsupportedLive] = await Promise.all([
      getSecFundamentals(stocksToAnalyze.map((s) => s.symbol)),
      getRiskStats(stocksToAnalyze.map((s) => ({ symbol: s.symbol, chainlinkFeed: s.chainlinkFeed }))),
      asked.length ? getUnsupportedLive(asked) : Promise.resolve({}),
    ]);
    // Let a cache refresh that is still running finish after the response (serverless would freeze it)
    after(() => Promise.all([secFundamentalsPending(), riskStatsPending()]).then(() => undefined));

    const report = runAutonomousStockAgent({
      fundamentals,
      risk,
      unsupportedLive,
      stocks: stocksToAnalyze,
      userPrompt,
      promptSteps,
      riskProfile,
      capitalUsd,
      builderCode: BUILDER_CODE,
      currentWeights,
    });

    // Anonymous usage counters for /stats (skipped for internal calls, crawlers and the team)
    after(async () => {
      await countUsage(request, "agent_request");
      if (report.allocations.some((a) => a.capitalSharePct > 0)) await countUsage(request, "agent_basket");
    });
    return NextResponse.json({ ok: true, report });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to run the stock agent. Please retry." }, { status: 500 });
  }
}
