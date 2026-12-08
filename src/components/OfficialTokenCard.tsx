"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { OFFICIAL_TOKEN } from "@/lib/officialToken";

type TokenData = {
  ok: boolean;
  priceUsd?: number | null;
  fdvUsd?: number | null;
  totalSupply?: number | null;
  volume24hUsd?: number | null;
  liquidityUsd?: number | null;
  change24hPct?: number | null;
  poolName?: string | null;
};

const usd = (v: number | null | undefined) =>
  v === null || v === undefined
    ? "—"
    : v >= 1
      ? `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
      : `$${v.toPrecision(3)}`;
const compact = (v: number | null | undefined) =>
  v === null || v === undefined ? "—" : v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });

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

  const live = data?.ok ? data : null;
  const stats: [string, string][] = [
    ["Price", usd(live?.priceUsd)],
    ["FDV", usd(live?.fdvUsd)],
    ["Liquidity", usd(live?.liquidityUsd)],
    ["24h volume", usd(live?.volume24hUsd)],
    ["Supply", compact(live?.totalSupply)],
    ["Launched", `${OFFICIAL_TOKEN.launchDate} · Bankr`],
  ];

  return (
    <section data-testid="official-token" className="mx-auto max-w-7xl px-4 mt-10">
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">Official token: ${OFFICIAL_TOKEN.symbol}</h2>
            <p className="text-[11px] text-slate-400">
              Community token for people following the build, launched with Bankr on {OFFICIAL_TOKEN.chain}. This is the
              only official contract; anything else using the name is not ours.
            </p>
          </div>
          {live?.change24hPct !== null && live?.change24hPct !== undefined && (
            <span className={`text-xs font-semibold ${live.change24hPct >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
              {live.change24hPct >= 0 ? "+" : ""}
              {live.change24hPct.toFixed(1)}% 24h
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

        <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-xl border border-slate-800/80 px-3 py-2">
              <dt className="text-[10px] uppercase tracking-wide text-slate-500">{k}</dt>
              <dd className="text-xs font-semibold text-slate-100">{data === null && k !== "Launched" ? "…" : v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
          <a href={OFFICIAL_TOKEN.basescanUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline">
            BaseScan <ExternalLink className="h-3 w-3" />
          </a>
          <a href={OFFICIAL_TOKEN.poolUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline">
            Pool{live?.poolName ? ` (${live.poolName})` : ""} on GeckoTerminal <ExternalLink className="h-3 w-3" />
          </a>
          <a href={OFFICIAL_TOKEN.launchTweetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline">
            Launch post <ExternalLink className="h-3 w-3" />
          </a>
          {data?.ok === false && <span className="text-slate-500">Market data unavailable right now.</span>}
        </div>

        <p className="text-[10px] text-slate-500">
          Not a stock, not backed by stocks and not a share of MAXXAGENT. It is not used anywhere in the product and no
          promises are tied to its price. Data: GeckoTerminal, refreshed every few minutes. Not financial advice.
        </p>
      </div>
    </section>
  );
}
