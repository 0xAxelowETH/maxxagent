import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { miniappEmbedTags } from "@/lib/miniappEmbed";
import { basketToQuery } from "@/lib/shareBasket";
import { SITE_URL, ogPaths } from "@/lib/siteMeta";

const TITLE = "Start with $5 — your first tokenized stock basket on Base";
const DESCRIPTION =
  "Pick an example basket of Coinbase tokenized stocks, choose $5, $10 or $25, review the prices and sign from your own wallet. Non-custodial, on Base.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/start" },
  openGraph: { type: "website", siteName: "MAXXAGENT", url: "/start", title: TITLE, description: DESCRIPTION, images: [{ url: ogPaths.home.card, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [ogPaths.home.card] },
  other: miniappEmbedTags({ siteUrl: SITE_URL, path: "/start", buttonTitle: "Start with $5", imageUrl: `${SITE_URL}${ogPaths.home.tall}` }),
};

// Examples only, not recommendations: three different shapes (focused, spread, higher volatility)
const BASKETS: { name: string; blurb: string; weights: Record<string, number>; note?: string }[] = [
  { name: "AI leaders", blurb: "Chips, cloud and models.", weights: { NVDAc: 4000, MSFTc: 3000, GOOGLc: 3000 } },
  { name: "Big tech five", blurb: "Five of the largest US companies, equal weights.", weights: { AAPLc: 2000, MSFTc: 2000, AMZNc: 2000, GOOGLc: 2000, METAc: 2000 } },
  { name: "Moonshots", blurb: "EVs, space and bitcoin.", weights: { TSLAc: 4000, SPCXc: 3000, MSTRc: 3000 }, note: "Higher volatility: bigger swings both ways." },
];
const AMOUNTS = [5, 10, 25];
const buyHref = (b: (typeof BASKETS)[number], usd: number) => `/?${basketToQuery(b.weights, usd)}&name=${encodeURIComponent(b.name)}`;

export default function StartPage() {
  return (
    <main className="min-h-screen xl:pl-64 bg-[#02050c] bg-cyber-grid px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <SiteNav />
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-cyan-300">First basket · from $5</p>
          <h1 className="text-2xl font-extrabold text-white">Own a slice of several stocks in one go</h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Coinbase&apos;s tokenized stocks live on Base and trade 24/7. Pick an example basket and an amount: MAXXAGENT
            splits it across the stocks, shows you every price against the official Chainlink NAV, and you sign from your own
            wallet. Nothing is held by us.
          </p>
        </div>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
            ["1", "Have $5+ on Base", "USDC or ETH, plus a few cents of ETH for gas."],
            ["2", "Pick a basket", "Tap an amount below. The basket opens ready to review."],
            ["3", "Review and sign", "See each price vs NAV and the guaranteed minimum, then confirm in your wallet."],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-2xl border border-slate-800 bg-[#0b1120] p-4">
              <p className="font-mono text-xs text-cyan-300">Step {n}</p>
              <p className="mt-1 text-sm font-extrabold text-white">{t}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{d}</p>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          {BASKETS.map((b) => (
            <div key={b.name} className="rounded-2xl border border-slate-800 bg-[#0b1120] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-extrabold text-white">{b.name}</h2>
                <p className="text-xs text-slate-400">{b.blurb}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(b.weights).map(([sym, bps]) => (
                  <Link key={sym} href={`/stock/${sym}`} className="rounded-lg border border-slate-700/80 bg-[#050b18] px-2.5 py-1 font-mono text-xs text-slate-200 hover:border-cyan-700">
                    {sym} <span className="text-cyan-300">{bps / 100}%</span>
                  </Link>
                ))}
              </div>
              {b.note && <p className="mt-2 text-xs text-amber-300/90">{b.note}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {AMOUNTS.map((usd) => (
                  <Link
                    key={usd}
                    href={buyHref(b, usd)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                      usd === AMOUNTS[0]
                        ? "bg-gradient-to-r from-[#4C6FFF] to-cyan-500 text-white shadow-lg shadow-[#4C6FFF]/25 hover:brightness-110"
                        : "border border-slate-700 text-slate-200 hover:bg-slate-800/60"
                    }`}
                  >
                    Buy with ${usd}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-cyan-900/60 bg-cyan-950/20 p-5 text-sm text-slate-300">
          <h2 className="text-sm font-extrabold text-white">Prefer your own mix?</h2>
          <p className="mt-1">
            Tell the agent what you want in plain English, for example <em>“AI and cloud, no Tesla, max 30% each”</em>. It
            builds the basket with the reason and source behind every pick.{" "}
            <Link href="/?tab=agent" className="whitespace-nowrap text-cyan-300 underline">
              Ask the agent →
            </Link>
          </p>
        </section>

        <p className="text-xs leading-relaxed text-slate-500">
          These baskets are examples, not recommendations or financial advice. Tokenized stocks are only for eligible persons
          outside the United States, and their prices can fall. You can sell any time from the Portfolio tab. See the{" "}
          <Link href="/terms" className="underline hover:text-slate-300">
            Terms &amp; Risk Disclosure
          </Link>{" "}
          and the{" "}
          <Link href="/faq" className="underline hover:text-slate-300">
            FAQ
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
