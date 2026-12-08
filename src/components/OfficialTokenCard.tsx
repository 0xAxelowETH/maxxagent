"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, ShieldAlert, ShieldCheck } from "lucide-react";
import { OFFICIAL_TOKEN, TOKEN_RELATED } from "@/lib/officialToken";

type Vesting = { totalTokens: number; releasedTokens: number; availableNowTokens: number; start: string; cliffEnd: string; end: string };
type TokenData = {
  ok: boolean;
  priceUsd?: number | null;
  fdvUsd?: number | null;
  volume24hUsd?: number | null;
  liquidityUsd?: number | null;
  change24hPct?: number | null;
  poolName?: string | null;
  holders?: number | null;
  top10Pct?: number | null;
  honeypot?: boolean | null;
  onchain?: {
    totalSupply: number;
    inPoolPct: number | null;
    lockedForVestingPct: number | null;
    creatorWalletTokens: number;
    vesting: Vesting;
  } | null;
};

const usd = (v: number | null | undefined) =>
  v === null || v === undefined ? "—" : v >= 1 ? `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : `$${v.toPrecision(3)}`;
const compact = (v: number | null | undefined) =>
  v === null || v === undefined ? "—" : v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`);
const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : "—");
const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

const GECKO_TOKEN = `https://www.geckoterminal.com/base/tokens/${OFFICIAL_TOKEN.address}`;
const SRC = {
  chain: { label: "BaseScan (contract)", href: OFFICIAL_TOKEN.readContractUrl },
  holders: { label: "BaseScan holders", href: OFFICIAL_TOKEN.holdersUrl },
  gecko: { label: "GeckoTerminal", href: GECKO_TOKEN },
  pool: { label: "GeckoTerminal pool", href: OFFICIAL_TOKEN.poolUrl },
};

function LookAlikeChecker() {
  const [input, setInput] = useState("");
  const v = input.trim().toLowerCase();
  const valid = /^0x[0-9a-f]{40}$/.test(v);
  const known = valid ? TOKEN_RELATED[v] : undefined;
  return (
    <div className="space-y-2">
      <label htmlFor="token-check" className="text-xs font-semibold text-white">
        Is this the real ${OFFICIAL_TOKEN.symbol}? Paste a contract address
      </label>
      <input
        id="token-check"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="0x…"
        spellCheck={false}
        autoComplete="off"
        className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-500"
      />
      {v && !valid && <p className="text-[11px] text-slate-400">A contract address is 0x followed by 40 characters.</p>}
      {valid && known === "official" && (
        <p data-testid="token-check-result" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <ShieldCheck className="h-4 w-4" /> Official. This is the ${OFFICIAL_TOKEN.symbol} contract.
        </p>
      )}
      {valid && known && known !== "official" && (
        <p data-testid="token-check-result" className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
          <ShieldAlert className="h-4 w-4" /> Not the token: this is {known}.
        </p>
      )}
      {valid && !known && (
        <p data-testid="token-check-result" className="flex items-start gap-1.5 text-xs font-semibold text-rose-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            Not ours. Any token at this address is not ${OFFICIAL_TOKEN.symbol}, even if it uses the name or logo. The only
            official contract is {short(OFFICIAL_TOKEN.address)}.
          </span>
        </p>
      )}
    </div>
  );
}

export function OfficialTokenCard() {
  const [data, setData] = useState<TokenData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/token")
      .then((r) => r.json())
      .then((j: TokenData) => alive && setData(j))
      .catch(() => alive && setData({ ok: false }));
    return () => {
      alive = false;
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_TOKEN.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the address is still selectable */
    }
  };

  const loading = data === null;
  const oc = data?.onchain;
  const vest = oc?.vesting;
  const facts: { k: string; v: string; src: { label: string; href: string } }[] = [
    { k: "Total supply", v: compact(oc?.totalSupply), src: SRC.chain },
    { k: "In the Uniswap v4 pool", v: pct(oc?.inPoolPct), src: SRC.holders },
    { k: "Locked for creator vesting", v: pct(oc?.lockedForVestingPct), src: SRC.holders },
    {
      k: "Creator vesting",
      v: vest
        ? `${compact(vest.totalTokens)} tokens · ${compact(vest.releasedTokens)} released · first unlock ${day(vest.cliffEnd)} · fully vested ${day(vest.end)}`
        : "—",
      src: SRC.chain,
    },
    { k: "Creator wallet holds", v: oc ? `${compact(oc.creatorWalletTokens)} tokens` : "—", src: { label: short(OFFICIAL_TOKEN.creator), href: `https://basescan.org/address/${OFFICIAL_TOKEN.creator}` } },
    { k: "Holders", v: data?.holders != null ? `${data.holders} · top 10 hold ${pct(data.top10Pct)}` : "—", src: SRC.gecko },
    { k: "Honeypot check", v: data?.honeypot === false ? "Passed (can be sold)" : data?.honeypot ? "Flagged" : "—", src: SRC.gecko },
    { k: "Price · FDV", v: `${usd(data?.priceUsd)} · ${usd(data?.fdvUsd)}`, src: SRC.gecko },
    { k: "Pool liquidity · 24h volume", v: `${usd(data?.liquidityUsd)} · ${usd(data?.volume24hUsd)}`, src: SRC.pool },
  ];

  return (
    <section id="official-token" data-testid="official-token" className="mx-auto max-w-7xl px-4 mt-10 scroll-mt-24">
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">Official token: ${OFFICIAL_TOKEN.symbol}</h2>
            <p className="text-[11px] text-slate-400">
              Community token for people following the build, launched with Bankr on {OFFICIAL_TOKEN.chain} on{" "}
              {day(`${OFFICIAL_TOKEN.launchDate}T12:00:00Z`)}. Same rule as the rest of MAXXAGENT: every number below links
              to where it comes from.
            </p>
          </div>
          {data?.change24hPct != null && (
            <span className={`text-xs font-semibold ${data.change24hPct >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
              {data.change24hPct >= 0 ? "+" : ""}
              {data.change24hPct.toFixed(1)}% 24h
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2">
          <code className="break-all font-mono text-[11px] text-cyan-300">{OFFICIAL_TOKEN.address}</code>
          <button
            type="button"
            onClick={copy}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
            aria-label="Copy contract address"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            <h3 className="mb-2 text-xs font-semibold text-white">Token facts</h3>
            <dl className="divide-y divide-slate-800/80 rounded-xl border border-slate-800/80" data-testid="token-facts">
              {facts.map((f) => (
                <div key={f.k} className="grid grid-cols-1 gap-1 px-3 py-2 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-3">
                  <dt className="text-[11px] text-slate-400">{f.k}</dt>
                  <dd className="text-xs font-semibold text-slate-100">{loading ? "…" : f.v}</dd>
                  <a href={f.src.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] text-cyan-300 underline">
                    {f.src.label} <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              ))}
            </dl>
            {data?.ok === false && <p className="mt-2 text-[11px] text-slate-500">Live data unavailable right now; the links still work.</p>}
          </div>
          <div className="space-y-4">
            <LookAlikeChecker />
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px]">
              <a href={OFFICIAL_TOKEN.basescanUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline">
                BaseScan <ExternalLink className="h-3 w-3" />
              </a>
              <a href={OFFICIAL_TOKEN.launchTweetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline">
                Launch post <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-slate-500">
          Not a stock, not backed by stocks and not a share of MAXXAGENT. It is not used anywhere in the product, there is
          no buy button here, and no promises are tied to its price. Not financial advice.
        </p>
      </div>
    </section>
  );
}
