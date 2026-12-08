/**
 * The MAXXAGENT community token, launched with Bankr on Base on 2026-11-30 (Doppler ERC20, Uniswap v4 pool).
 * Shown as information (home page card, FAQ, /bankr) so people can tell the real contract from look-alikes.
 * It stays out of the trading product: no buy button, never in a basket or paired with a stock.
 */
export const OFFICIAL_TOKEN = {
  symbol: "MAXXAGENT",
  chain: "Base",
  address: "0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3",
  basescanUrl: "https://basescan.org/token/0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3",
  holdersUrl: "https://basescan.org/token/0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3#balances",
  readContractUrl: "https://basescan.org/token/0xE99eC18e661F9cBD231AF635B82A1Cc578581Ba3#readProxyContract",
  launchTweetUrl: "https://x.com/bankrbot/status/2127402407466532937",
  launchDate: "2026-11-30",
  /** Uniswap v4 pool id (MAXXAGENT / WETH) */
  pool: "0x3e88d865840d88eed46946a47b30a640afb3c2f69e0bf7e2cb2723c06315fb28",
  poolUrl: "https://www.geckoterminal.com/base/pools/0x3e88d865840d88eed46946a47b30a640afb3c2f69e0bf7e2cb2723c06315fb28",
  poolManager: "0x498581fF718922c3f8e6A244956aF099B2652b2b",
  /** Creator wallet (Bankr launch): receives the vested 15% */
  creator: "0x5918B823EE30040911823774A4c1DE72cD2607D2",
} as const;

/** Known addresses around the token, for the look-alike checker. */
export const TOKEN_RELATED: Record<string, string> = {
  [OFFICIAL_TOKEN.address.toLowerCase()]: "official",
  [OFFICIAL_TOKEN.poolManager.toLowerCase()]: "Uniswap v4 PoolManager (holds the pool's tokens), not a token",
  [OFFICIAL_TOKEN.creator.toLowerCase()]: "the creator wallet (receives the vested 15%), not a token",
};
