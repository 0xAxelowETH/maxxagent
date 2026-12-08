import { NextResponse } from "next/server";
import { OFFICIAL_TOKEN } from "@/lib/officialToken";

/** Read-only market data for the official token (GeckoTerminal public API, cached 5 minutes). */
export const revalidate = 300;

const GECKO = "https://api.geckoterminal.com/api/v2/networks/base";
const num = (v: unknown) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Number(v));

export async function GET() {
  try {
    const res = await fetch(`${GECKO}/tokens/${OFFICIAL_TOKEN.address}?include=top_pools`, {
      headers: { accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`GeckoTerminal ${res.status}`);
    const j = await res.json();
    const a = j?.data?.attributes ?? {};
    const pools: { attributes?: Record<string, unknown> }[] = Array.isArray(j?.included) ? j.included : [];
    const pool = pools.find((p) => String(p.attributes?.address ?? "").toLowerCase() === OFFICIAL_TOKEN.pool) ?? pools[0];
    const pa = (pool?.attributes ?? {}) as { reserve_in_usd?: unknown; price_change_percentage?: { h24?: unknown }; name?: unknown };
    return NextResponse.json(
      {
        ok: true,
        priceUsd: num(a.price_usd),
        fdvUsd: num(a.fdv_usd),
        totalSupply: num(a.normalized_total_supply),
        volume24hUsd: num(a.volume_usd?.h24),
        liquidityUsd: num(pa.reserve_in_usd),
        change24hPct: num(pa.price_change_percentage?.h24),
        poolName: typeof pa.name === "string" ? pa.name : null,
        updatedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 200, headers: { "Cache-Control": "public, s-maxage=60" } });
  }
}
