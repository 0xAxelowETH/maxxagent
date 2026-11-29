"use client";

import { useEffect, useState } from "react";

interface Usage {
  ok: boolean;
  since: string;
  totals: Record<"agent_request" | "agent_basket" | "skill_basket" | "skill_stocks", number>;
  daily: { date: string; users: number; agent_request: number; agent_basket: number; skill_basket: number; skill_stocks: number }[];
}

const n = (v: number) => v.toLocaleString("en-US");

/** Agent and API usage next to the onchain trades (Base: "mention your API usage … anything that can point usage"). */
export function UsageStats() {
  const [u, setU] = useState<Usage | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    fetch("/api/usage", { signal: ac.signal })
      .then((r) => r.json())
      .then((d: Usage) => (d?.ok ? setU(d) : setFailed(true)))
      .catch(() => !ac.signal.aborted && setFailed(true));
    return () => ac.abort();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0b1120] p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold text-white">Agent &amp; API usage</h2>
        {u && <span className="font-mono text-[10px] text-slate-500">counting since {u.since} · UTC days</span>}
      </div>
      {failed && <p className="text-xs text-slate-400">Usage counters are unavailable right now.</p>}
      {!u && !failed && <div className="h-16 rounded-xl bg-slate-800/40 animate-pulse" aria-busy="true" />}
      {u && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            {[
              { label: "Agent requests", value: u.totals.agent_request, sub: "plain-English briefs answered" },
              { label: "Baskets built", value: u.totals.agent_basket, sub: "proposals with at least one stock" },
              { label: "Skill: baskets", value: u.totals.skill_basket, sub: "GET /api/skill/basket (Bankr skill)" },
              { label: "Skill: prices", value: u.totals.skill_stocks, sub: "GET /api/skill/stocks" },
            ].map((c) => (
              <div key={c.label} className="rounded-xl border border-slate-800 bg-[#050b18] p-3">
                <div className="font-sans text-[11px] text-slate-400">{c.label}</div>
                <div className="text-lg font-extrabold text-white">{n(c.value)}</div>
                <div className="font-sans text-[10px] text-slate-500">{c.sub}</div>
              </div>
            ))}
          </div>
          {u.daily.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead className="text-slate-500">
                  <tr className="text-left">
                    <th className="py-1.5 pr-3 font-normal">Day</th>
                    <th className="py-1.5 pr-3 font-normal text-right">People</th>
                    <th className="py-1.5 pr-3 font-normal text-right">Agent</th>
                    <th className="py-1.5 pr-3 font-normal text-right">Baskets</th>
                    <th className="py-1.5 pr-3 font-normal text-right">Skill</th>
                  </tr>
                </thead>
                <tbody className="text-slate-200">
                  {u.daily.map((d) => (
                    <tr key={d.date} className="border-t border-slate-800/80">
                      <td className="py-1.5 pr-3">{d.date}</td>
                      <td className="py-1.5 pr-3 text-right">{n(d.users)}</td>
                      <td className="py-1.5 pr-3 text-right">{n(d.agent_request)}</td>
                      <td className="py-1.5 pr-3 text-right">{n(d.agent_basket)}</td>
                      <td className="py-1.5 pr-3 text-right">{n(d.skill_basket + d.skill_stocks)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-[11px] leading-relaxed text-slate-500">
            Counted on the server, anonymously: “people” is an estimate of different visitors per day from a daily-salted hash
            (no IP address is stored, and days can&apos;t be linked). Internal calls, the proposal the app shows by itself on a first
            visit, link-preview crawlers and our own team&apos;s browsers are not counted. Code: <span className="font-mono">src/lib/usage.ts</span>.
          </p>
        </>
      )}
    </section>
  );
}
