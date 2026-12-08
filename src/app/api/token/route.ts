import { NextResponse } from "next/server";
import { createPublicClient, formatUnits, parseAbi } from "viem";
import { base } from "viem/chains";
import { OFFICIAL_TOKEN } from "@/lib/officialToken";
import { baseTransport } from "@/lib/rpc";

/** Read-only facts for the official token: onchain reads (supply split, vesting) + GeckoTerminal market data. */
export const revalidate = 300;

const GECKO = "https://api.geckoterminal.com/api/v2/networks/base";
const num = (v: unknown) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Number(v));
const client = createPublicClient({ chain: base, transport: baseTransport({ timeout: 8_000 }) });
const ABI = parseAbi([
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function vestingStart() view returns (uint256)",
  "function vestingSchedules(uint256) view returns (uint64 cliff, uint64 duration)",
  "function vestingOf(address account, uint256 scheduleId) view returns (uint256 totalAmount, uint256 releasedAmount)",
  "function computeAvailableVestedAmount(address account, uint256 scheduleId) view returns (uint256)",
]);
const T = OFFICIAL_TOKEN.address as `0x${string}`;
const tok = (v: bigint) => Number(formatUnits(v, 18));

async function gecko(path: string) {
  const res = await fetch(`${GECKO}${path}`, { headers: { accept: "application/json" }, next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GeckoTerminal ${res.status}`);
  return res.json();
}

async function onchain() {
  const read = <R,>(functionName: string, args: unknown[] = []) =>
    client.readContract({ address: T, abi: ABI, functionName: functionName as never, args: args as never }) as Promise<R>;
  const [supply, inPool, inContract, creatorBal, start, schedule, vest, available] = await Promise.all([
    read<bigint>("totalSupply"),
    read<bigint>("balanceOf", [OFFICIAL_TOKEN.poolManager]),
    read<bigint>("balanceOf", [T]),
    read<bigint>("balanceOf", [OFFICIAL_TOKEN.creator]),
    read<bigint>("vestingStart"),
    read<readonly [bigint, bigint]>("vestingSchedules", [0n]),
    read<readonly [bigint, bigint]>("vestingOf", [OFFICIAL_TOKEN.creator, 0n]),
    read<bigint>("computeAvailableVestedAmount", [OFFICIAL_TOKEN.creator, 0n]),
  ]);
  const s = Number(start);
  const [cliff, duration] = schedule.map(Number);
  const pct = (v: bigint) => (supply > 0n ? Number((v * 1_000_000n) / supply) / 10_000 : null);
  return {
    totalSupply: tok(supply),
    inPoolPct: pct(inPool),
    lockedForVestingPct: pct(inContract),
    creatorWalletTokens: tok(creatorBal),
    vesting: {
      totalTokens: tok(vest[0]),
      releasedTokens: tok(vest[1]),
      availableNowTokens: tok(available),
      start: new Date(s * 1000).toISOString(),
      cliffEnd: new Date((s + cliff) * 1000).toISOString(),
      end: new Date((s + duration) * 1000).toISOString(),
    },
  };
}

export async function GET() {
  const [market, info, chain] = await Promise.allSettled([
    gecko(`/tokens/${OFFICIAL_TOKEN.address}?include=top_pools`),
    gecko(`/tokens/${OFFICIAL_TOKEN.address}/info`),
    onchain(),
  ]);
  const a = market.status === "fulfilled" ? market.value?.data?.attributes ?? {} : {};
  const pools: { attributes?: Record<string, unknown> }[] =
    market.status === "fulfilled" && Array.isArray(market.value?.included) ? market.value.included : [];
  const pool = pools.find((p) => String(p.attributes?.address ?? "").toLowerCase() === OFFICIAL_TOKEN.pool) ?? pools[0];
  const pa = (pool?.attributes ?? {}) as { reserve_in_usd?: unknown; price_change_percentage?: { h24?: unknown }; name?: unknown };
  const ia = info.status === "fulfilled" ? info.value?.data?.attributes ?? {} : {};
  const ok = market.status === "fulfilled" || chain.status === "fulfilled";
  return NextResponse.json(
    {
      ok,
      priceUsd: num(a.price_usd),
      fdvUsd: num(a.fdv_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      liquidityUsd: num(pa.reserve_in_usd),
      change24hPct: num(pa.price_change_percentage?.h24),
      poolName: typeof pa.name === "string" ? pa.name : null,
      holders: num(ia.holders?.count),
      top10Pct: num(ia.holders?.distribution_percentage?.top_10),
      honeypot: typeof ia.is_honeypot === "boolean" ? ia.is_honeypot : null,
      onchain: chain.status === "fulfilled" ? chain.value : null,
      updatedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": ok ? "public, s-maxage=300, stale-while-revalidate=600" : "public, s-maxage=60" } }
  );
}
