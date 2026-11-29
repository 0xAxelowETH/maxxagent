import type { NextRequest } from "next/server";
import { kvEnabled, kvPipeline } from "./kv";

/**
 * Anonymous usage counters for the public traction page (/stats):
 *  - how often the agent and the Bankr skill endpoints are used, per day (UTC)
 *  - roughly how many different people used them each day (HyperLogLog of a daily-salted hash of IP + user
 *    agent; no IP or user agent is ever stored, and the salt changes every day, so days can't be linked)
 * Not counted: internal calls (OG cards, previews, the skill calling the agent, the app's automatic first-visit
 * proposal, all marked with INTERNAL_HEADER), crawlers, non-production
 * deployments, and browsers that opened /api/usage/optout (the team's own testing).
 */
export const USAGE_EVENTS = ["agent_request", "agent_basket", "skill_basket", "skill_stocks"] as const;
export type UsageEvent = (typeof USAGE_EVENTS)[number];

export const INTERNAL_HEADER = "x-maxx-internal";
export const OPTOUT_COOKIE = "maxx_team";
const BOT_UA = /bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|embedly|whatsapp|telegrambot|discordbot|preview|monitor|uptime|headless|lighthouse/i;
const KEEP_DAYS = 400;

const today = () => new Date().toISOString().slice(0, 10);
const salt = () => process.env.CRON_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "maxxagent";

// Web Crypto, so this also runs in the edge middleware (cached responses are counted there)
async function visitorId(req: NextRequest, day: string): Promise<string> {
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "").split(",")[0].trim();
  const ua = req.headers.get("user-agent") || "";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt()}|${day}|${ip}|${ua}`));
  return Array.from(new Uint8Array(digest).slice(0, 10), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function shouldCount(req: NextRequest): boolean {
  if (process.env.VERCEL_ENV !== "production" || !kvEnabled()) return false;
  if (req.headers.get(INTERNAL_HEADER)) return false;
  if (req.cookies.get(OPTOUT_COOKIE)?.value === "1") return false;
  return !BOT_UA.test(req.headers.get("user-agent") || "");
}

/** Counts one event. Never throws and never slows the response: call it inside `after()`. */
export async function countUsage(req: NextRequest, event: UsageEvent): Promise<void> {
  if (!shouldCount(req)) return;
  const day = today();
  const id = await visitorId(req, day).catch(() => "");
  if (!id) return;
  const ttl = KEEP_DAYS * 86400;
  await kvPipeline([
    ["INCR", `usage:t:${event}`],
    ["INCR", `usage:d:${event}:${day}`],
    ["EXPIRE", `usage:d:${event}:${day}`, ttl],
    ["PFADD", `usage:u:${day}`, id],
    ["EXPIRE", `usage:u:${day}`, ttl],
  ]).catch(() => undefined);
}

export interface UsageSummary {
  since: string;
  totals: Record<UsageEvent, number>;
  daily: ({ date: string; users: number } & Record<UsageEvent, number>)[];
}

export const USAGE_SINCE = "2026-11-29";

export async function readUsage(days = 14): Promise<UsageSummary | null> {
  if (!kvEnabled()) return null;
  const dates = Array.from({ length: days }, (_, i) => new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10)).filter((d) => d >= USAGE_SINCE);
  const cmds: (string | number)[][] = [
    ["MGET", ...USAGE_EVENTS.map((e) => `usage:t:${e}`)],
    ...dates.map((d) => ["MGET", ...USAGE_EVENTS.map((e) => `usage:d:${e}:${d}`)]),
    ...dates.map((d) => ["PFCOUNT", `usage:u:${d}`]),
  ];
  const r = await kvPipeline<unknown>(cmds);
  const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const row = (vals: unknown) => Object.fromEntries(USAGE_EVENTS.map((e, i) => [e, num((vals as unknown[] | null)?.[i])])) as Record<UsageEvent, number>;
  const daily = dates
    .map((date, i) => ({ date, users: num(r[1 + dates.length + i]), ...row(r[1 + i]) }))
    .filter((d) => d.users > 0 || USAGE_EVENTS.some((e) => d[e] > 0));
  return { since: USAGE_SINCE, totals: row(r[0]), daily };
}
