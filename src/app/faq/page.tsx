import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { OFFICIAL_TOKEN } from "@/lib/officialToken";

export const metadata: Metadata = {
  title: "FAQ — MAXXAGENT",
  description:
    "How MAXXAGENT works: buying Coinbase tokenized stocks on Base from your own wallet, costs, approvals, P/L, risks and why the US is blocked.",
};

const GITHUB = "https://github.com/0xAxelowETH/maxxagent";

const FAQ: { id?: string; q: string; a: React.ReactNode }[] = [
  {
    q: "What is MAXXAGENT?",
    a: (
      <>
        A free, open-source interface for Coinbase tokenized stocks on Base. A rule-based agent proposes baskets from live
        data (Chainlink NAV, DEX prices, liquidity), and you buy or sell from your own wallet. MAXXAGENT never holds your
        funds and cannot move them.
      </>
    ),
  },
  {
    q: "What do I need to start?",
    a: (
      <>
        A wallet on Base (browser wallet, Coinbase Smart Wallet, or a phone wallet via WalletConnect), USDC or ETH on Base
        (at least $0.50 per stock), plus a little ETH on Base for network fees. No USDC? Choose <em>Pay with ETH</em> in the
        Swap panel. You must be outside the United States and meet the{" "}
        <Link href="/terms" className="text-cyan-300 underline">
          eligibility terms
        </Link>
        .
      </>
    ),
  },
  {
    q: "How does a purchase work?",
    a: (
      <ol className="list-decimal pl-5 space-y-1">
        <li>Choose an amount in the Swap panel (paid in USDC or ETH), or a basket in the Agent tab.</li>
        <li>MAXXAGENT finds a route on KyberSwap and shows a review: amount, estimate, guaranteed minimum, cost and price vs NAV.</li>
        <li>
          Only after <em>Confirm in wallet</em> does your wallet open. It asks for an exact-amount USDC approval (once per
          amount) and the swap, in one prompt if it supports batching.
        </li>
        <li>The stock tokens go straight to your wallet. The app then reads what actually arrived onchain.</li>
      </ol>
    ),
  },
  {
    q: "What are these tokens exactly?",
    a: (
      <>
        Coinbase-issued B20 tokens on Base that track US stocks (NVDAc, AAPLc, TSLAc…). They are not the shares themselves
        and give no voting or shareholder rights beyond what the token provides. A <em>multiplier</em> says how many shares
        one token stands for (see the next question). Coinbase publishes a prospectus for each token (linked on every stock
        card).
      </>
    ),
  },
  {
    q: "Why does 1 SNDKc token equal 8 shares? (the multiplier)",
    a: (
      <>
        The token in your wallet never changes: you keep the same number of tokens. What changes is how many real shares
        each token stands for, and that number is the multiplier (<code>uiMultiplier</code>, read live from the token
        contract). It starts at 1.
        <br />
        <br />
        <b>Dividends: small steps up.</b> A cash dividend is reinvested into more shares, so the multiplier rises a little
        (for example 1 NVDAc is about 1.0005 shares). That small extra is real value.
        <br />
        <br />
        <b>Stock splits: one big step.</b> SanDisk split its stock 8-for-1 on Nov 19, 2026, so 1 SNDKc went from 1 share to 8 shares.
        One SNDKc token now stands for 8 shares, each at 1/8 of the old share price. The value of your tokens did not
        change: an 8 is not an 8x gain. You don&apos;t need to claim, swap or do anything.
        <br />
        <br />
        Prices on MAXXAGENT are per token, so the SNDKc price did not drop by 8. Share counts are shown with the multiplier
        already applied, so they match the real stock.
        <br />
        <br />
        <b>Example: buying $1 of SNDKc.</b> At about $707 per token you get about 0.0014 SNDKc. That token amount stands for
        about 0.0113 shares (x8) at about $88 per share (/8), which is still $1. The 8 is not leverage like a perp or
        futures: if SanDisk moves 1%, your $1 moves 1%.
      </>
    ),
  },
  {
    q: "Why do NAV and DEX prices differ?",
    a: (
      <>
        The Chainlink NAV follows the real stock and updates while US markets are open (24/5). DEX prices trade 24/7, so on
        nights and weekends they can drift above or below NAV. MAXXAGENT shows both, and refuses a swap whose price is more
        than 5% worse than NAV.
      </>
    ),
  },
  {
    q: "What does it cost?",
    a: (
      <>
        MAXXAGENT charges no fee. You pay network gas and the DEX cost of the route (price impact + pool fees), shown in the
        review before you sign. Routes costing more than 1.5% are refused. The default max slippage is 0.5% (you can pick 0.3% or 1% on the review screen): if the price
        moves more than that before your swap lands, the swap reverts and you keep your funds (only gas is spent).
      </>
    ),
  },
  {
    q: "Why does my wallet ask for an approval?",
    a: (
      <>
        Token swaps need permission for the KyberSwap router to take the exact amount you are swapping (paying with ETH
        needs no approval). MAXXAGENT always
        requests the exact amount, never an unlimited approval, and only for KyberSwap&apos;s router contract on Base.
      </>
    ),
  },
  {
    q: "How is my P/L calculated?",
    a: (
      <>
        From your own onchain history: the USDC you actually paid for each stock (or the ETH you paid, valued with Chainlink
        ETH/USD at that block) gives an average cost, and the live Chainlink NAV gives the current value. Realized P/L comes
        from the USDC you received when selling. If a stock arrived without a payment (bought with another token, sent from
        another wallet), its cost is valued at the NAV at that moment and marked <em>est.</em> The same history powers the{" "}
        <em>Trade history</em> list in the Portfolio tab, with a BaseScan link for every trade.
      </>
    ),
  },
  {
    q: "How does Rebalance work?",
    a: (
      <>
        In the Agent tab, once you hold stocks, MAXXAGENT compares your portfolio with the agent&apos;s basket weights. Step 1
        sells what is overweight; step 2 buys what is underweight with the USDC that came back (you can add extra USDC).
        Moves under 2% are skipped to save fees, and if your portfolio is too small for every stock to reach the $0.50
        minimum, it tells you how much to add instead of selling. Each step goes through the normal review screen.
      </>
    ),
  },
  {
    q: "Can I share a basket?",
    a: (
      <>
        Yes. <em>Copy share link</em> creates a link like <code>/?basket=NVDAc-40,MSFTc-30&amp;amount=50</code>. Whoever opens
        it sees the same basket loaded, ready to review. It only fills in the form: nothing is bought until they confirm in
        their own wallet.
      </>
    ),
  },
  {
    q: "How is a MAXXAGENT basket different from an index token?",
    a: (
      <>
        Index tokens wrap several stocks into one new token: you hold that token. With MAXXAGENT you hold the <strong>tokenized stocks themselves</strong>, each in your own wallet, bought in
        one confirmation from about $1.50. There is no new token, no pooled fund and no fee from us; a published index here
        is only a recipe (names and weights) in an onchain registry, and anyone can buy the same stocks from their own
        wallet. The agent also shows its research with sources and keeps your limits. Both are useful; they are different
        tools.
      </>
    ),
  },
  {
    q: "What is the Paired tab?",
    a: (
      <>
        A read-only list of community and meme tokens on Base whose liquidity pool trades against one of the 10 tokenized
        stocks (for example a token paired with SPCXc). It is built from DexScreener&apos;s public data and keeps only pools
        with at least $10K of liquidity that are 7+ days old or traded $1K+ in the last 24h; stablecoins, ETH/BTC and other
        wrappers of the same stocks are left out. Because such a token is priced in its stock, its dollar price also moves
        with that stock, so each card shows both 24h moves. <strong>These are third-party tokens:</strong> MAXXAGENT did not
        create or review them, doesn&apos;t endorse them and can&apos;t trade them. <em>Trade SPCXc</em> opens the stock
        itself in the Swap panel, never the token. Meme tokens can lose all their value. See the{" "}
        <Link href="/terms" className="text-cyan-300 underline">
          risk disclosure
        </Link>
        .
      </>
    ),
  },
  {
    q: "Can I use MAXXAGENT from Bankr?",
    a: (
      <>
        Yes. Install the <em>MAXXAGENT Baskets</em> skill in your Bankr agent and ask for a basket in plain English. Bankr
        shows the weights, the limits kept and the sources, and gives you a link that opens the basket here, where you buy
        it from your own wallet. The skill never trades and needs no API key.{" "}
        <Link href="/bankr" className="text-cyan-300 underline">
          Step-by-step guide
        </Link>
        .
      </>
    ),
  },
  {
    id: "token",
    q: "Does MAXXAGENT have a token?",
    a: (
      <>
        Yes: <b>${OFFICIAL_TOKEN.symbol}</b>, a community token for people following the build, launched with Bankr on{" "}
        {OFFICIAL_TOKEN.chain}. The only official contract is{" "}
        <a href={OFFICIAL_TOKEN.basescanUrl} target="_blank" rel="noopener noreferrer" className="break-all font-mono text-cyan-300 underline">
          {OFFICIAL_TOKEN.address}
        </a>
        . Any other contract using the name is not ours.
        <br />
        <br />
        It is not a stock, not backed by stocks, and not a share of MAXXAGENT. It gives no rights, no revenue and no
        access to anything, and there are no promises or roadmap tied to its price. It is kept out of the product: you
        can&apos;t buy it here, and it is never part of a basket. Bankr&apos;s standard launch put 85% of the supply in the
        pool and vested 15% to the creator over a year; creator fees from trading go to the builder&apos;s wallet.
        <br />
        <br />
        Memecoin risk: the price can go to zero. Only buy what you can afford to lose. Not financial advice.
      </>
    ),
  },
  {
    q: "Where can I see MAXXAGENT's usage?",
    a: (
      <>
        The{" "}
        <Link href="/stats" className="text-cyan-300 underline">
          Live stats
        </Link>{" "}
        page counts trades, volume and wallets routed through MAXXAGENT, read directly from onchain swap events, with each
        transaction linked so anyone can verify it. The team&apos;s own test wallets are excluded.
      </>
    ),
  },
  {
    q: "Why is the site blocked in the United States?",
    a: (
      <>
        Coinbase tokenized stocks are only available to persons in eligible jurisdictions outside the US, and apps that
        integrate them must apply that restriction. Visitors from the US and US territories see a block page.
      </>
    ),
  },
  {
    q: "What is the Builder Code in my transactions?",
    a: (
      <>
        Every swap carries MAXXAGENT&apos;s Base Builder Code (an ERC-8021 tag at the end of the transaction data). It credits
        the activity to MAXXAGENT for the Base Stocks Maxxing Season. It does not change what you pay or receive.
      </>
    ),
  },
  {
    q: "Is it safe? Can I check the code?",
    a: (
      <>
        MAXXAGENT is non-custodial: every transaction is built for your address and signed in your wallet, and you can verify
        each one on BaseScan. The full source code is public (MIT) on{" "}
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">
          GitHub
        </a>
        . Tokenized stocks still carry real risks (price, liquidity, issuer, smart contract, oracle): read the{" "}
        <Link href="/terms" className="text-cyan-300 underline">
          risk disclosure
        </Link>
        . Nothing here is financial advice.
      </>
    ),
  },
  {
    q: "Something went wrong. How do I get help?",
    a: (
      <>
        Check the transaction on BaseScan first: a reverted swap returns your funds minus gas. For bugs or questions, open an
        issue on{" "}
        <a href={`${GITHUB}/issues`} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">
          GitHub
        </a>
        . Never share your seed phrase: no one from MAXXAGENT will ever ask for it.
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen xl:pl-64 bg-[#02050c] bg-cyber-grid px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <SiteNav current="faq" />
        <div>
          <h1 className="text-2xl font-extrabold text-white">Frequently asked questions</h1>
          <p className="text-sm text-slate-400">How MAXXAGENT works, what it costs, and what to watch out for.</p>
        </div>
        <div className="space-y-3">
          {FAQ.map(({ id, q, a }) => (
            <details key={q} id={id} className="group scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0b1120] p-4 open:border-slate-700">
              <summary className="cursor-pointer list-none text-sm font-bold text-white flex items-center justify-between gap-3">
                {q}
                <span className="text-slate-500 transition group-open:rotate-45">+</span>
              </summary>
              <div className="mt-3 text-sm leading-relaxed text-slate-300 space-y-2">{a}</div>
            </details>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          See also the{" "}
          <Link href="/terms" className="underline hover:text-slate-300">
            Terms of Use &amp; Risk Disclosure
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
