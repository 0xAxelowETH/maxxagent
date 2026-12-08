/**
 * The MAXXAGENT community token, launched with Bankr on Base on 2026-11-30.
 * Shown as information (home page card, FAQ, /bankr) so people can tell the real contract from look-alikes.
 * It stays out of the trading product: no buy button, never in a basket or paired with a stock.
 */
export const OFFICIAL_TOKEN = {
  symbol: "MAXXAGENT",
  chain: "Base",
  address: "0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3",
  basescanUrl: "https://basescan.org/token/0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3",
  launchTweetUrl: "https://x.com/bankrbot/status/2127402407466532937",
  launchDate: "2026-11-30",
  pool: "0x3e88d865840d88eed46946a47b30a640afb3c2f69e0bf7e2cb2723c06315fb28",
  poolUrl: "https://www.geckoterminal.com/base/pools/0x3e88d865840d88eed46946a47b30a640afb3c2f69e0bf7e2cb2723c06315fb28",
} as const;
