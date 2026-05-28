export type TradeSide = "buy" | "sell";

export type NormalizedTrade = {
  wallet: string;
  token: string;
  side: TradeSide;
  amountToken: number;
  amountUsd: number;
  priceUsd: number;
  txHash: string;
  timestamp: Date;
  status: "open" | "closed" | "ignored";
};

export type ClosedPosition = {
  wallet: string;
  token: string;
  entryUsd: number;
  exitUsd: number;
  realizedPnlUsd: number;
  roiPercent: number;
  holdingMinutes: number;
  openedAt: Date;
  closedAt: Date;
  win: boolean;
};

export type WalletScore = {
  wallet: string;
  winrate7d: number;
  winrate30d: number;
  winrateAll: number;
  closedTrades: number;
  volumeUsd: number;
  activeDays: number;
  consistencyScore: number;
  reliabilityScore: number;
  score: number;
  qualified: boolean;
  disqualificationReason?: string;
  lastIndexedAt: Date;
};

export type RawTransactionSnapshot = {
  signature: string;
  wallet: string;
  blockTime?: number;
  provider: "helius";
  payload: unknown;
};

export type TokenPricePoint = {
  token: string;
  priceUsd: number;
  timestamp: Date;
};

export type LiquiditySnapshot = {
  token: string;
  liquidityUsd: number;
  volume24hUsd: number;
  pairAddress?: string;
};
