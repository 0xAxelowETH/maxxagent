import { NextResponse } from "next/server";
import { OPTOUT_COOKIE } from "@/lib/usage";

/**
 * Opens once in the team's own browsers so their testing isn't counted in the public usage numbers.
 * Harmless for anyone else: it can only lower the counts. ?undo=1 removes it.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const undo = new URL(request.url).searchParams.has("undo");
  const res = NextResponse.json(
    { ok: true, counted: undo, note: undo ? "This browser is counted again." : "This browser is no longer counted in the usage numbers on /stats." },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(OPTOUT_COOKIE, undo ? "" : "1", { path: "/", maxAge: undo ? 0 : 60 * 60 * 24 * 400, sameSite: "lax", secure: true, httpOnly: true });
  return res;
}
