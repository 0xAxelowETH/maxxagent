<p align="center"><img src="public/brand/maxxagent-logo.png" alt="MAXXAGENT" width="520" /></p>

# MAXXAGENT

**Build your own index of Coinbase tokenized stocks on Base, or let an agent propose one, and buy it in one flow from your own wallet.**

**Live:** [maxxagent.xyz](https://maxxagent.xyz) · also a Farcaster mini app · [Live stats](https://maxxagent.xyz/stats) · [How to verify](https://maxxagent.xyz/verify) · [Status](https://maxxagent.xyz/status) · [Start with $5](https://maxxagent.xyz/start) · [Bankr skill](https://maxxagent.xyz/bankr) · [FAQ](https://maxxagent.xyz/faq)

Built for the **Base Builder Quest: Stocks Maxxing Season** (Nov 5 – Dec 12, 2026), track **Agentic Stock Finance**, launch partner **Bankr**.

> Not financial advice. Coinbase tokenized stocks are only available to persons in eligible jurisdictions outside the United States. MAXXAGENT is an independent project and is not affiliated with, endorsed or sponsored by Base, Coinbase, Chainlink, KyberSwap, any Stocks Maxxing partner, or any referenced company. Tokens are not the shares themselves and give no shareholder rights beyond what the token provides.

<p align="center">
  <img src="public/brand/screens/screen-1.png" width="240" alt="Build your own stock index" />
  <img src="public/brand/screens/screen-2.png" width="240" alt="The agent reads a plain-language request" />
  <img src="public/brand/screens/screen-3.png" width="240" alt="Stock page with live NAV vs DEX" />
</p>

## What it does

| Feature | Details |
| --- | --- |
| **Build an index** | Pick from the 10 Coinbase B20 stocks MAXXAGENT supports (NVDAc, AAPLc, TSLAc, MSFTc, METAc, GOOGLc, AMZNc, MSTRc, SNDKc, SPCXc: deep Base liquidity and a Chainlink price), filter/search stock sliders (`Selected`, `Not selected`, ticker), set weights, buy the whole basket at once (at least $0.50 per stock), or share it as a link (`/?basket=NVDAc-40,MSFTc-30&amount=50`) |
| **Basket agent** | A transparent, rule-based agent (no LLM) reads plain-language mandates with **multi-step follow-up refinements** (*Refine this basket*): themes (AI, cloud, big tech, space, crypto, Elon Musk companies…), named stocks, exclusions ("no Tesla", "remove Tesla", "anything but Tesla", "replace Tesla with Apple"), caps ("max 25%", "cap each at 35%": never broken, the rest stays in USDC), "only …", number of stocks, equal weights, **your own weights** ("60% Apple 40% Microsoft", "half in Nvidia"), risk, and discount / dividend / liquidity / **profitable** / **growth** preferences. It scores every stock on live data: DEX vs Chainlink NAV gap, liquidity, dividend multiplier, and **volatility and largest fall from the last ~2 months of Chainlink NAV** |
| **Agent limits** | Limits it can keep are never broken: "max 30% per stock" keeps the cap and leaves the rest in USDC when the stocks can't hold it; "keep 20% in cash"; a conservative basket leaves out stocks above 60% a year volatility. What it can't follow (a stock outside the 10, more than 90% in cash) is marked *not possible* instead of being dropped silently. Each limit is shown as *kept*, *adjusted* or *not possible*, with the reason |
| **Facts, assumptions, opinions** | Facts are separated from assumptions and from the rule-based opinions, and each fact links to its source: the Chainlink feed, the DEX pool, the token, and the company's own **SEC 10-K** (revenue, growth, net income). A stock Coinbase issues but MAXXAGENT doesn't support (e.g. Netflix → NFLXc) is named with why: its live Base pool size and no Chainlink price. Orders large for a stock's pool get a "check before buying" note. It never trades on its own |
| **Saved target** | Save a basket as your target; each visit checks the wallet against it, flags drift or a broken weight limit, and opens a rebalance plan you sign step by step |
| **One-flow buy & sell** | Pay with **USDC or ETH**. Routed through the KyberSwap aggregator with **1 confirmation on EIP-5792 smart wallets** and **step-by-step fallback on standard wallets** (with per-leg sequential progress), exact-amount approvals only. Routes costing over 1.5% or priced more than 5% worse than the Chainlink NAV are refused |
| **Review before signing** | Estimate, guaranteed minimum, cost vs NAV, max slippage 0.3 / 0.5 / 1%, quote countdown. The wallet opens only after *Confirm* |
| **Portfolio** | Holdings at NAV, **P/L since purchase** (average cost from the wallet's onchain history, including ETH buys), **onchain trade history** with BaseScan links, direct sell, plus a wallet-free **Sample portfolio (demo)** valued at live Chainlink NAVs with simulated drift & rebalance preview |
| **Drift alerts** | Pick when to be warned (2 / 5 / 10% off target, or any stock above its limit). In the Farcaster mini app, "Alert me" lets the agent check the wallet after each US trading day (Vercel Cron, Chainlink NAV on Base) and send a notification that opens the rebalance plan. Read-only: it never trades. A rebalance history with BaseScan links is kept per wallet |
| **Rebalance** | Moves current holdings toward an agent basket: sell overweight, then buy underweight with the proceeds; guards against tiny portfolios |
| **Stock pages** | `/stock/[symbol]`: live NAV, DEX price and gap, liquidity, volume, market cap, **shares per token** (the B20 multiplier: reinvested dividends nudge it up; a stock split such as SanDisk's 8-for-1 raises it to 8 without changing the value, so it is shown as "1 token = 8 shares", never as "8x"), 24-hour / 7-day / 30-day NAV vs DEX chart from the busiest pool (highlighting closed US market gaps), the issuer's transfer policy read onchain, and US market status |
| **Live stats** | `/stats` counts every trade MAXXAGENT routed, read from onchain router events (team test wallets excluded), plus anonymous **agent & API usage**: agent requests, baskets built, Bankr skill calls and people per day (`/api/usage`; daily-salted hashes, no IP stored, team browsers opted out; the proposal the app runs by itself on a first visit isn't counted) |
| **Start with $5** | `/start`: three example baskets with $5 / $10 / $25 buttons that open the buy step pre-filled, plus what you need (USDC or ETH on Base and a few cents of gas) |
| **Bankr skill** | *MAXXAGENT Baskets* for the Bankr agent ([`bankr-skill/maxxagent-baskets`](bankr-skill/maxxagent-baskets), in review for the [Bankr skills catalog](https://github.com/BankrBot/skills/pull/874)): `GET /api/skill/basket?prompt=…` returns the basket, limits, facts with sources and a buy link; `needsConfirmation` makes the agent ask before offering it when part of a request can't be followed. `GET /api/skill/stocks` gives live prices. Read-only, no key; guide at `/bankr` |
| **Official token** | `$MAXXAGENT`, a community token launched with Bankr on Base on 2026-11-30: [`0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3`](https://basescan.org/token/0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3). Not a stock, not backed by stocks and not a share of MAXXAGENT; no promises tied to its price. Kept out of the trading product (no buy button, never in a basket): the home page shows the contract with live market data from GeckoTerminal (`/api/token`), and the FAQ and `/bankr` list it too, so the real contract can be told from look-alikes (`src/lib/officialToken.ts`) |
| **On phones** | Every page fits a 390 px screen (checked on `/start`, the Agent tab, the review screen and stock pages). Wallets on a phone: Coinbase Smart Wallet (passkey) or WalletConnect (MetaMask, Trust, Rainbow…) |
| **Status & B20 monitor** | `/status` shows every data source live (Base RPC, Chainlink, KyberSwap, B20 transfer rules, DexScreener, GeckoTerminal) with what breaks if it's down. Since Base's Denim upgrade issuers can restrict who executes transfers, so the health check reads each stock's sender / receiver / executor policies onchain and confirms the KyberSwap router and Uniswap v4 PoolManager are still allowed; a GitHub Actions workflow runs it every 6 hours and emails the team on failure |
| **ERC-8004 agent** | Registered in the ERC-8004 (Trustless Agents) Identity Registry on Base as agentId **1202095** ([tx](https://basescan.org/tx/0xcf8285ec29ac4f8139033f01eb14ebc858c60220022e8aa733d772aa03ff38d3)); registration file at `/agent-registration.json`, domain proof at `/.well-known/agent-registration.json` |
| **Read-only preview** | `/preview` opens from every country, including where trading is blocked (e.g. for reviewers in the US): market heatmap, read-only **Published indexes** from the onchain registry, a live example of the agent's research (limits, weights, facts with sources, assumptions, stocks not picked), official news feed, and Dark/Light theme toggle. Informational only, with a Regulation S notice: no wallet, no orders, no links into the trading pages; rendered on the server, so the browser calls no API (those stay blocked). Not indexed by search engines |
| **Index factsheet** | Each published index page reads like a fund factsheet: key facts (holdings, largest weight, top-3 concentration, published / last change, no index fee, no custody), sector mix, the weighted change of the constituents' Chainlink NAV since publication (labelled hypothetical), data sources per stock (Chainlink feed, token contract, Coinbase prospectus) and the main risks |
| **Market heatmap** | Treemap of the 10 stocks on the Market tab: tile size = value of the tokens on Base (supply × NAV) or 24h DEX volume, colour = 24h DEX price change, or the gap between the DEX price and the last Chainlink NAV; when Wall Street is closed a strip says when it opens (New York time) while the tokens keep trading; refreshes every minute while the tab is open; each tile opens the stock page |
| **News & filings** | A News tab (and a section on each stock page) lists the companies' own SEC filings, the press releases they attach to them (earnings, leadership changes, deals) and company news from the official newsroom feeds of NVIDIA, Apple, Microsoft, Meta and Google (free public RSS, deduplicated against the SEC press releases), each with topic tags, a short opening line, a link to the original on sec.gov and the token's price change since it was published (24/7 DEX price, or the Chainlink NAV for older items). Public documents only; no article text, images or outlet logos. Labelled "not financial advice" |
| **Paired tokens** | A Paired tab lists the meme and community tokens on Base whose pools trade against one of the 10 tokenized stocks (for example a token paired with SPCXc), read from DexScreener's public API: only pools with at least $10K of liquidity that are 7+ days old or traded $1K+ in 24h; stablecoins, ETH/BTC and other wrappers of the same stocks are left out. Each card shows the token's registered logo, liquidity, 24h volume, price, pool age and its 24h move next to its paired stock's (it is priced in that stock, so it moves with it too), with links to the pool and the token. Linked both ways with the stocks: "Trade SPCXc" opens the Swap panel on the stock, and every stock page and the terminal show "Community tokens paired with …". Read-only and labelled third-party: MAXXAGENT never routes swaps into these tokens |
| **Share cards** | Every page previews as its own card on X, Telegram, Farcaster and chat apps: the home page, each stock (live NAV and 7-day line), each index factsheet, a shared basket (name, ticker chip, creator, weight bar), the agent's answer and the Bankr guide (`/api/og/*`, 1200×630 and 3:2, pre-rendered and warmed after each deploy) |
| **Mini app** | Opens inside Farcaster clients with the host wallet connected automatically; shared links render as a launch card; casts shared to MAXXAGENT open the stocks they mention |
| **Index registry** | [`StockMaxxIndexRegistry`](https://basescan.org/address/0xdd059D85d1327a5A4b9cA14cF0A6DF82C7b86909) on Base (source verified on [BaseScan](https://basescan.org/address/0xdd059D85d1327a5A4b9cA14cF0A6DF82C7b86909#code) and [Sourcify](https://repo.sourcify.dev/8453/0xdd059D85d1327a5A4b9cA14cF0A6DF82C7b86909)) publishes index names and weights onchain so anyone can buy the same basket. No deposits, no payable functions, no token transfers, no fees; only an index's creator can change its weights. First index: #1 `MAXX-AIC3` (GOOGLc / MSFTc / NVDAc). Buys of each index are counted from onchain swaps |
| **Attribution** | Every transaction carries the ERC-8021 Builder Code (`ox/erc8021`), 32-byte aligned so it survives smart-wallet batching, plus the `dataSuffix` capability |

## For judges: verify it yourself

Full walk-through: **[maxxagent.xyz/verify](https://maxxagent.xyz/verify)**.

1. **Builder Code** — every MAXXAGENT transaction's input data ends with the suffix of `bc_ewm6gcvz`:
   `62635f65776d366763767a0b0080218021802180218021802180218021`
2. **Router source tag** — swaps go through KyberSwap's router on Base (`0x6131B5fae19EA4f9D964eAc0408E4408b66337b5`) with `source=maxxagent`, visible in the router's `ClientData` event next to its `Swapped` event.
3. **Live usage** — [/stats](https://maxxagent.xyz/stats) computes trades, volume, unique wallets and Builder Code coverage from those events; the team's test wallets `0xD986…9e33` and `0xA711…fDb8` are excluded. We never trade to inflate it. Agent and API usage (agent requests, Bankr skill calls) is counted separately and anonymously at [/api/usage](https://maxxagent.xyz/api/usage).
4. **One wallet from a terminal** — `npm run verify:trades -- --wallet=0x… --hours=72` reads trades the way indexers do (transaction input for EOA / EIP-7702 wallets, the UserOperation inside `EntryPoint.handleOps` for ERC-4337).

## Trust & safety

- **Non-custodial:** transactions are built for the user's own address and signed in their wallet; the server never sees a key.
- **Terms gate:** the first visit requires 6 explicit confirmations (non-US/OFAC, 18+, not advice, risks, non-custodial, Terms). See `/terms`.
- **Geo-block:** U.S. visitors see a "not available" page and every API returns HTTP 451 (host geo header). The mini app manifest, brand images and link-preview tags stay public for crawlers that run in the U.S.
- **Double-trade guards:** if a wallet errors after a batch may have been sent, token balances and the nonce are compared before anything is sent again. A batch the wallet accepted is never resent, a wallet prompt left open keeps the order locked (the app asks you to reject it before retrying), and a leg that hasn't arrived yet is reported as "not confirmed", never as reverted, unless a receipt proves it.
- **Third-party tokens:** the Paired tab only lists tokens paired with the stocks, read-only and labelled as third-party; MAXXAGENT never routes swaps into them.
- **Reporting a vulnerability:** see [SECURITY.md](SECURITY.md) (private advisory, no public issues).
- **Security headers:** CSP `frame-ancestors` limited to the site and mini app hosts (Farcaster, Base App), HSTS, nosniff, Permissions-Policy; `x-powered-by` removed.
- **API hardening:** per-IP rate limits, whitelisted tokens and router, size limits, bounded slippage, secrets redacted from errors. Private RPC server-side only with failover.

## Architecture

| Path | Purpose |
| --- | --- |
| `src/app/HomeClient.tsx` | App shell: Market overview, Pro Terminal, swap execution orchestration, wallet state & dynamic tab loader |
| `src/components/tabs/*` | Lazy-loaded tabs: `AgentTab.tsx`, `IndexesTab.tsx`, `PortfolioTab.tsx` (incl. demo preview), `PairedTab.tsx`, `PublicAttributionTab.tsx` (`/?studio`) |
| `src/components/PortfolioDonutChart.tsx` | Shared portfolio/index weight ring and token color map |
| `src/app/page.tsx` | Server wrapper: a shared basket link gets its own preview card |
| `src/app/stock/[symbol]`, `index/[id]`, `preview`, `stats`, `verify`, `faq`, `terms`, `share`, `start`, `bankr`, `status` | Stock pages, index factsheets, read-only Reg S preview, live stats, verification guide, FAQ, terms, cast-share handler, first-basket page, Bankr skill guide, system status |
| `src/app/.well-known/farcaster.json` | Mini app manifest |
| `src/app/api/stocks` | Live B20 + Chainlink + DEX data, wallet balances (stocks, USDC, ETH) |
| `src/app/api/swap` | Builds swap calldata (USDC or ETH in; whitelist, NAV guard, cost cap, Builder Code) |
| `src/app/api/agent` | Rule-based basket proposal (adds SEC figures, live risk and unsupported-stock liquidity) |
| `src/app/api/og` | Share card image for a basket or index |
| `src/app/api/news`, `src/lib/newsFeed.ts`, `src/components/NewsFeed.tsx` | News & filings feed (SEC EDGAR filings and press releases, official company newsroom RSS, price change since publication; cached 15 min and on the CDN) |
| `src/app/api/paired`, `src/components/PairedForStock.tsx` | Tokens paired with the stocks (DexScreener, filtered, cached 10 min) and the panel under each stock's chart |
| `src/app/api/pnl` | P/L and trade history from the wallet's onchain transfers |
| `src/app/api/stats` | Onchain usage stats from router events |
| `src/app/api/history`, `indexes`, `health` | Price history, registry reads, health check (incl. B20 transfer rules) |
| `src/app/api/skill`, `bankr-skill/maxxagent-baskets` | Read-only endpoints for other agents and the Bankr skill (SKILL.md, catalog.json) |
| `src/app/api/usage`, `src/lib/usage.ts` | Anonymous agent and API usage counters (Upstash) |
| `src/lib/b20Guard.ts` | B20 transfer-policy and pause checks for all 10 stocks |
| `src/lib/mandate.ts` | Plain-language request reader (themes, names, exclusions, count, weights) |
| `src/lib/agentEngine.ts` | Scoring, selection, weights, limits, facts and explanations |
| `src/lib/secFundamentals.ts` | Revenue, growth and net income from each company's SEC 10-K (EDGAR, cached a day) |
| `src/lib/riskStats.ts` | Volatility and largest fall from each Chainlink NAV feed (cached 12 h) |
| `src/lib/unsupportedStocks.ts` | Coinbase stocks MAXXAGENT doesn't support, with live Base liquidity |
| `src/lib/shareBasket.ts` | Share-link parsing and share-card paths |
| `src/lib/basketExecutor.ts` | Review, batching, fallbacks, double-send guards, receipt tracking |
| `src/lib/rebalance.ts` | Rebalance planner |
| `src/middleware.ts` | Geo-block, rate limits, canonical-domain redirect |
| `contracts/StockMaxxIndexRegistry.sol` | Non-custodial index registry |

## Quick start

```bash
npm install
cp .env.example .env.local     # fill in NEXT_PUBLIC_BASE_BUILDER_CODE (+ optional BASE_RPC_URL)
npm run dev                    # http://localhost:3000
```

Checks (no funds needed):

```bash
npm run test                   # all 6 suites: contracts, agent, rebalance, indexmatch, drift, market
npm run test:e2e               # 29 user journeys in a browser with a read-only mock wallet (-- --url=https://maxxagent.xyz for production)
npm run test:agent             # mandate parser, multi-step follow-up, weights & limits checks
npm run test:rebalance         # rebalance planner unit checks
npm run test:attribution       # Builder Code survives EOA, EIP-7702 and ERC-4337 batching
npm run test:contracts         # 19 registry checks via a single eth_call
npm run test:swap              # simulates a swap into each stock on mainnet
```

Full checklist: [TESTING.md](TESTING.md). Production build without touching a running dev server: `NEXT_DIST_DIR=.next-audit npx next build`.

Registry (optional): `npm run deploy:mainnet` is a dry run (simulation, cost, checks); `-- --confirm` deploys, `--owner=0x…` hands the allowlist admin to another wallet; `npm run verify:registry` verifies the source on Sourcify.

Brand and mini app assets: `npm run brand`, `node scripts/generate-miniapp-assets.mjs`, `node scripts/capture-miniapp-screens.mjs`.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_BUILDER_CODE` | yes | ERC-8021 Builder Code |
| `BASE_RPC_URL` | recommended | Private Base RPC (server-only); public RPCs are rate-limited |
| `NEXT_PUBLIC_SITE_URL` | on deploy | Public URL (Open Graph, mini app manifest) |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | for phone wallets | WalletConnect / Reown project id |
| `CANONICAL_HOST` | optional | Redirects the old hosts to this domain |
| `FARCASTER_ACCOUNT_HEADER` / `_PAYLOAD` / `_SIGNATURE` | optional | Override the manifest's account association |
| `STATS_EXCLUDE` | optional | Extra wallets excluded from `/stats` |
| `INDEX_HIDE` | optional | Registry index ids hidden from the site |
| `SEC_USER_AGENT` | recommended | Contact string SEC EDGAR asks automated clients to send (e.g. `MAXXAGENT admin@yourdomain`) |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | for drift alerts | Upstash Redis (Vercel Storage → Upstash, free plan). Stores each alert's FID, wallet, target and notification token. Without it alerts are off and everything else works |
| `CRON_SECRET` | optional | When set, Vercel Cron must send it; other callers of `/api/cron/drift` get 401 |
| `FINNHUB_API_KEY` | optional, local only | Adds company headlines to the news feed. Finnhub's free plan is for personal use and its terms forbid sharing the data without written approval, so leave it unset on public deployments unless Finnhub has approved that use |
| `DEPLOYER_PRIVATE_KEY` | deploy only | Registry deployment (never commit) |
| `NEXT_PUBLIC_INDEX_REGISTRY_ADDRESS` | auto | Written by `deploy:mainnet` |

## Known limits

- The Chainlink NAV updates 24/5 and is frozen outside market hours; DEX prices trade 24/7 and can drift.
- DEX liquidity data can miss pools; GeckoTerminal's public API is rate-limited (charts fall back to Chainlink only).
- The aggregator may throttle bursts; the swap API retries and re-routes.
- Right after a deploy the agent's SEC figures and live risk take about a minute to load; until then it says so and uses fixed beta estimates. P/L and stats answer "loading" instead of timing out, and the pages retry.
- The news feed covers official SEC filings and press releases, not media coverage; the first load after a deploy takes about a minute (the tab retries by itself).
- The Paired tab depends on DexScreener's public API and lists third-party tokens as found onchain; it does not review them.
- Fonts are self-hosted (`src/app/fonts`, SIL Open Font License): `next/font/google` broke builds when Google Fonts changed its responses.
- Coinbase lists 358 tokenized stocks; MAXXAGENT supports the 10 with deep Base liquidity and a Chainlink price, and names the others as not supported.
- The registry's owner can only add or remove tokens from its allowlist; it cannot touch indexes or funds.

## License and brand

The code is open source under the [MIT License](LICENSE). The MAXXAGENT name, logo and brand assets (`public/brand/`) are **not** covered by the MIT License and may not be used to name or promote another product; see [NOTICE](NOTICE). Building on the code is welcome: please give your project its own name and keep the copyright notice.
