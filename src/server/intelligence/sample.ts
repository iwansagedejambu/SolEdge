import type { NormalizedTrade } from "@/server/intelligence/types";

const wallet = "sample-wallet-real-winrate";
const token = "BONK";
const start = Date.UTC(2026, 4, 1, 12, 0, 0);

export const sampleTrades: NormalizedTrade[] = [
  {
    wallet,
    token,
    side: "buy",
    amountToken: 100,
    amountUsd: 100,
    priceUsd: 1,
    txHash: "tx-buy-1",
    timestamp: new Date(start),
    status: "open",
  },
  {
    wallet,
    token,
    side: "buy",
    amountToken: 50,
    amountUsd: 50,
    priceUsd: 1,
    txHash: "tx-buy-2",
    timestamp: new Date(start + 30 * 60_000),
    status: "open",
  },
  {
    wallet,
    token,
    side: "sell",
    amountToken: 150,
    amountUsd: 220,
    priceUsd: 1.4667,
    txHash: "tx-sell-1",
    timestamp: new Date(start + 180 * 60_000),
    status: "closed",
  },
  {
    wallet,
    token: "WIF",
    side: "buy",
    amountToken: 40,
    amountUsd: 200,
    priceUsd: 5,
    txHash: "tx-buy-3",
    timestamp: new Date(start + 24 * 60 * 60_000),
    status: "open",
  },
  {
    wallet,
    token: "WIF",
    side: "sell",
    amountToken: 40,
    amountUsd: 160,
    priceUsd: 4,
    txHash: "tx-sell-2",
    timestamp: new Date(start + 26 * 60 * 60_000),
    status: "closed",
  },
];

export const sampleWallet = wallet;
