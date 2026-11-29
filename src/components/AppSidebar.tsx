"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  CircleHelp,
  Code2,
  Coins,
  FileText,
  Flame,
  Layers,
  Newspaper,
  Puzzle,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { MaxxAgentLogo } from "./BrandLogo";

export type AppTabId = "terminal" | "agent" | "indexes" | "news" | "paired" | "traction" | "public";

// App sections, shared by the wide-screen sidebar and the tab bar below the app header
export const SECTION_TABS: { id: AppTabId; label: string; icon: typeof TrendingUp; badge: string; href: string }[] = [
  { id: "terminal", label: "Market", icon: TrendingUp, badge: "10 stocks", href: "/" },
  { id: "agent", label: "Agent", icon: Bot, badge: "Agentic", href: "/?tab=agent" },
  { id: "indexes", label: "Indexes", icon: Layers, badge: "Onchain", href: "/?tab=indexes" },
  { id: "news", label: "News", icon: Newspaper, badge: "Live", href: "/?tab=news" },
  { id: "paired", label: "Paired", icon: Coins, badge: "Meme", href: "/?tab=paired" },
  { id: "traction", label: "Portfolio", icon: Zap, badge: "Yours", href: "/?tab=portfolio" },
  { id: "public", label: "Studio", icon: Flame, badge: "Team", href: "/?studio" },
];

// Pages outside the app: guides, proofs and terms
// `img`: a partner mark shown as is (Bankr's own logo, unchanged, as a "works with" marker)
export const RESOURCE_LINKS: { href: string; label: string; icon: typeof TrendingUp; img?: string; isNew?: boolean }[] = [
  { href: "/start", label: "Start with $5", icon: Rocket, isNew: true },
  { href: "/bankr", label: "Bankr skill", icon: Puzzle, img: "/logos/partners/bankr.svg" },
  { href: "/verify", label: "Verify", icon: ShieldCheck },
  { href: "/stats", label: "Live stats", icon: BarChart3 },
  { href: "/status", label: "Status", icon: Activity },
  { href: "/faq", label: "FAQ", icon: CircleHelp },
  { href: "/terms", label: "Terms", icon: FileText },
];

const tabClass = (active: boolean) =>
  `flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition-all cursor-pointer ${
    active
      ? "bg-gradient-to-r from-[#4C6FFF] to-[#1d4ed8] text-white shadow-lg shadow-[#4C6FFF]/25 border border-blue-400/30"
      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"
  }`;

/**
 * The wide-screen (xl) sidebar, on the app and on every content page so it never disappears.
 * Inside the app, `onTab` switches tabs in place; on other pages the same entries link to `/?tab=…`.
 */
export function AppSidebar({ activeTab, onTab, studioMode = false }: { activeTab?: AppTabId; onTab?: (id: AppTabId) => void; studioMode?: boolean }) {
  const pathname = usePathname();
  return (
    <aside
      className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-slate-800/80 bg-[#040814]/95 backdrop-blur-xl xl:flex"
      aria-label="Sidebar"
    >
      {onTab ? (
        <button type="button" onClick={() => onTab("terminal")} className="px-4 pt-4 pb-3 text-left cursor-pointer" aria-label="MAXXAGENT home">
          <MaxxAgentLogo size={34} tagline="Stock indexes on Base" />
        </button>
      ) : (
        <Link href="/" className="px-4 pt-4 pb-3" aria-label="MAXXAGENT home">
          <MaxxAgentLogo size={34} tagline="Stock indexes on Base" />
        </Link>
      )}
      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Sidebar sections">
        <p className="px-2 pb-1.5 pt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">App</p>
        <div className="space-y-1">
          {SECTION_TABS.filter((tab) => tab.id !== "public" || studioMode).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const inner = (
              <>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{tab.label}</span>
                <span className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold ${isActive ? "bg-white/20 text-white" : "bg-slate-800/90 text-slate-500"}`}>
                  {tab.badge}
                </span>
              </>
            );
            return onTab ? (
              <button key={tab.id} type="button" onClick={() => onTab(tab.id)} aria-current={isActive ? "page" : undefined} className={tabClass(isActive)}>
                {inner}
              </button>
            ) : (
              <Link key={tab.id} href={tab.href} className={tabClass(false)}>
                {inner}
              </Link>
            );
          })}
        </div>
        <p className="px-2 pb-1.5 pt-5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">Resources</p>
        <div className="space-y-1">
          {RESOURCE_LINKS.map((l) => {
            const Icon = l.icon;
            const isCurrent = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition ${
                  isCurrent ? "border-slate-700/80 bg-slate-800/90 text-white" : "border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                }`}
              >
                {l.img ? <img src={l.img} alt="" className="h-4 w-4 shrink-0 rounded" /> : <Icon className="h-4 w-4 shrink-0" />}
                <span className="flex-1">{l.label}</span>
                {l.isNew && <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-300">New</span>}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="space-y-2 border-t border-slate-800/80 px-4 py-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          LIVE · BASE MAINNET
        </span>
        <a
          href="https://github.com/0xAxelowETH/maxxagent"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-300"
        >
          <Code2 className="h-3.5 w-3.5" /> Open source (MIT)
        </a>
      </div>
    </aside>
  );
}
