export type Wallet = {
  address: string;
  alias: string;
  score: number;
  winrate: number;
  pnl7d: number;
  pnl30d: number;
  profitFactor: number;
  consistency: number;
  drawdown: number;
  behaviorType: string;
  insiderRisk: number;
  replicability: number;
  holdTime: string;
  trades: number;
};

export type FeedEvent = {
  id: string;
  type: "buy" | "sell" | "convergence" | "conviction" | "whale";
  wallet: string;
  token: string;
  amount: string;
  score: number;
  age: string;
};

export type TokenIntel = {
  address: string;
  symbol: string;
  name: string;
  smartHolders: number;
  recentEntries: number;
  concentration: number;
  overlap: number;
  conviction: number;
  liquidity: number;
  marketCap: number;
  priceChange24h: number;
  holdersByType: {
    sniper: number;
    momentum: number;
    whale: number;
    swing: number;
    copy: number;
  };
};

export type Trade = {
  token: string;
  side: "BUY" | "SELL";
  amount: string;
  pnl: number;
  hold: string;
  time: string;
};

export type AlertRule = {
  id: string;
  name: string;
  channel: "Telegram" | "Discord" | "Web Push";
  trigger: string;
  status: "active" | "paused";
  latency: string;
};

export type OpsMetric = {
  label: string;
  value: string;
  target: string;
  status: "healthy" | "watch" | "degraded";
};

export const wallets: Wallet[] = [
  {
    address: "7vX2kH9pQm4nR8sT1bLc6W3dAeYzU5FqJgN2rP0xVla",
    alias: "Repeat Edge",
    score: 94,
    winrate: 72.4,
    pnl7d: 18420,
    pnl30d: 69300,
    profitFactor: 3.8,
    consistency: 88,
    drawdown: 9.2,
    behaviorType: "Momentum scalper",
    insiderRisk: 18,
    replicability: 84,
    holdTime: "2h 18m",
    trades: 214,
  },
  {
    address: "5QbtL3nDs8YuS2VhW9ApC7mR4xGkZ1fTe6PjNa0yBcr",
    alias: "Rotation Lead",
    score: 91,
    winrate: 68.1,
    pnl7d: 14210,
    pnl30d: 81240,
    profitFactor: 3.2,
    consistency: 91,
    drawdown: 6.8,
    behaviorType: "Sector rotation",
    insiderRisk: 11,
    replicability: 89,
    holdTime: "5h 42m",
    trades: 168,
  },
  {
    address: "2FsaP8kLd0QyM6xRv4HnJ9bCeT5uW1GzA7VcX3mNoiK",
    alias: "Launch Sniper",
    score: 87,
    winrate: 64.5,
    pnl7d: 22870,
    pnl30d: 58910,
    profitFactor: 2.7,
    consistency: 73,
    drawdown: 18.6,
    behaviorType: "Early entry",
    insiderRisk: 61,
    replicability: 42,
    holdTime: "41m",
    trades: 302,
  },
  {
    address: "9NmcR5tYp2AwE7qLs0HdK4vFz8Bxu1GgQ6jPe3nCoiM",
    alias: "Patient Whale",
    score: 85,
    winrate: 59.7,
    pnl7d: 9300,
    pnl30d: 44780,
    profitFactor: 2.5,
    consistency: 81,
    drawdown: 11.4,
    behaviorType: "Whale accumulator",
    insiderRisk: 24,
    replicability: 71,
    holdTime: "1d 3h",
    trades: 76,
  },
  {
    address: "3KbVa8nUx6GqZ1sMh9TdP2rCy4LfW0AjE7YpRc5oNbm",
    alias: "Clean Copier",
    score: 82,
    winrate: 66.2,
    pnl7d: 7870,
    pnl30d: 30110,
    profitFactor: 2.3,
    consistency: 86,
    drawdown: 7.5,
    behaviorType: "Retail-replicable",
    insiderRisk: 8,
    replicability: 93,
    holdTime: "3h 07m",
    trades: 119,
  },
  {
    address: "6CpaT2vJx9NwQ4eKr1ByM8hDs7FgZ0LuP5RcX3sAoiV",
    alias: "Exit Risk",
    score: 69,
    winrate: 81.8,
    pnl7d: 45100,
    pnl30d: 99200,
    profitFactor: 4.6,
    consistency: 44,
    drawdown: 36.9,
    behaviorType: "Insider-like",
    insiderRisk: 87,
    replicability: 19,
    holdTime: "13m",
    trades: 47,
  },
];

export const feedEvents: FeedEvent[] = [
  { id: "f1", type: "convergence", wallet: "Repeat Edge", token: "WIF", amount: "6 wallets aligned", score: 91, age: "12s" },
  { id: "f2", type: "buy", wallet: "Clean Copier", token: "POPCAT", amount: "$18.4K", score: 86, age: "38s" },
  { id: "f3", type: "whale", wallet: "Patient Whale", token: "JUP", amount: "$91.2K", score: 79, age: "1m" },
  { id: "f4", type: "conviction", wallet: "Rotation Lead", token: "BONK", amount: "+34% position", score: 88, age: "2m" },
  { id: "f5", type: "sell", wallet: "Launch Sniper", token: "MEW", amount: "2.7x realized", score: 74, age: "4m" },
];

export const tokenIntel: TokenIntel[] = [
  {
    address: "WIFSo1edgeToken1111111111111111111111111111111",
    symbol: "WIF",
    name: "dogwifhat",
    smartHolders: 41,
    recentEntries: 12,
    concentration: 28,
    overlap: 64,
    conviction: 82,
    liquidity: 14300000,
    marketCap: 2210000000,
    priceChange24h: 8.4,
    holdersByType: { sniper: 8, momentum: 14, whale: 5, swing: 9, copy: 5 },
  },
  {
    address: "POPSo1edgeToken2222222222222222222222222222222",
    symbol: "POPCAT",
    name: "Popcat",
    smartHolders: 34,
    recentEntries: 9,
    concentration: 21,
    overlap: 58,
    conviction: 77,
    liquidity: 8100000,
    marketCap: 684000000,
    priceChange24h: 5.7,
    holdersByType: { sniper: 5, momentum: 10, whale: 4, swing: 6, copy: 9 },
  },
  {
    address: "JUPSo1edgeToken3333333333333333333333333333333",
    symbol: "JUP",
    name: "Jupiter",
    smartHolders: 27,
    recentEntries: 6,
    concentration: 18,
    overlap: 43,
    conviction: 69,
    liquidity: 39200000,
    marketCap: 1840000000,
    priceChange24h: -1.8,
    holdersByType: { sniper: 2, momentum: 5, whale: 9, swing: 8, copy: 3 },
  },
  {
    address: "BONKSo1edgeToken44444444444444444444444444444",
    symbol: "BONK",
    name: "Bonk",
    smartHolders: 52,
    recentEntries: 15,
    concentration: 32,
    overlap: 71,
    conviction: 74,
    liquidity: 26700000,
    marketCap: 2960000000,
    priceChange24h: 3.2,
    holdersByType: { sniper: 11, momentum: 18, whale: 7, swing: 6, copy: 10 },
  },
];

export const scoreHistory = [58, 61, 67, 64, 72, 75, 81, 79, 86, 91, 94];
export const pnlCurve = [0, 4200, 3100, 9200, 14100, 12800, 22300, 30500, 45100, 59600, 69300];
export const winrateTrend = [54, 56, 58, 61, 59, 64, 66, 68, 69, 71, 72.4];

export const trades: Trade[] = [
  { token: "WIF", side: "BUY", amount: "$12.8K", pnl: 4200, hold: "1h 22m", time: "14:02" },
  { token: "POPCAT", side: "SELL", amount: "$21.5K", pnl: 9100, hold: "4h 11m", time: "13:18" },
  { token: "BONK", side: "BUY", amount: "$8.4K", pnl: -650, hold: "38m", time: "12:41" },
  { token: "MEW", side: "SELL", amount: "$17.2K", pnl: 3700, hold: "2h 05m", time: "11:26" },
  { token: "JUP", side: "BUY", amount: "$24.0K", pnl: 0, hold: "open", time: "10:54" },
];

export const alertRules: AlertRule[] = [
  {
    id: "a1",
    name: "High-conviction smart buy",
    channel: "Telegram",
    trigger: "score > 85 and replicability > 70",
    status: "active",
    latency: "2.6s",
  },
  {
    id: "a2",
    name: "Wallet convergence",
    channel: "Discord",
    trigger: "4+ tracked wallets enter same token",
    status: "active",
    latency: "3.1s",
  },
  {
    id: "a3",
    name: "Unusual insider pattern",
    channel: "Web Push",
    trigger: "insider risk delta > 20",
    status: "paused",
    latency: "4.4s",
  },
];

export const opsMetrics: OpsMetric[] = [
  { label: "API uptime", value: "99.93%", target: ">99.5%", status: "healthy" },
  { label: "Feed latency", value: "2.8s", target: "<5s", status: "healthy" },
  { label: "API response", value: "186ms", target: "<300ms", status: "healthy" },
  { label: "Reconnect time", value: "1.4s", target: "<2s", status: "healthy" },
  { label: "Queue failures", value: "0.18%", target: "<0.5%", status: "watch" },
  { label: "Provider fallback", value: "ready", target: "ready", status: "healthy" },
];

export const pipelineStages = [
  { name: "Solana Stream", status: "healthy", lag: "0.9s" },
  { name: "Transaction Parser", status: "healthy", lag: "1.1s" },
  { name: "Normalizer", status: "healthy", lag: "1.4s" },
  { name: "Redis Queue", status: "watch", lag: "2.0s" },
  { name: "PostgreSQL Storage", status: "healthy", lag: "2.3s" },
  { name: "Scoring Engine", status: "healthy", lag: "2.6s" },
  { name: "Realtime Broadcast", status: "healthy", lag: "2.8s" },
];

export const userPreferences = {
  plan: "Pro",
  alertChannels: ["Telegram", "Discord", "Web Push"],
  maxRealtimeDelaySeconds: 5,
  watchlistLimit: "unlimited",
  defaultFilters: {
    minWinrate: 58,
    minReplicability: 70,
    maxInsiderRisk: 45,
  },
};

export function findWallet(address: string) {
  return wallets.find((wallet) => wallet.address.toLowerCase() === address.toLowerCase());
}

export function findToken(addressOrSymbol: string) {
  const needle = addressOrSymbol.toLowerCase();
  return tokenIntel.find(
    (token) => token.address.toLowerCase() === needle || token.symbol.toLowerCase() === needle,
  );
}
