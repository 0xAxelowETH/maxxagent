import { NextResponse } from "next/server";
import { readUsage } from "@/lib/usage";

/**
 * Public, anonymous usage counters (agent requests, baskets built, Bankr skill calls, people per day).
 * How they are counted: src/lib/usage.ts. Shown on /stats next to the onchain trades.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const usage = await readUsage(14).catch(() => null);
  if (!usage) return NextResponse.json({ ok: false, error: "Usage counters are unavailable right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ ok: true, ...usage }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } });
}
