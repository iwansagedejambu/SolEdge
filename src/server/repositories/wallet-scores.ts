import { getWalletScores } from "@/lib/db";
import { env } from "@/lib/env";
import { wallets, type Wallet } from "@/lib/mock-data";

type WalletScoreRow = {
  wallet: string;
  score: string | number;
  winrate_7d: string | number;
  winrate_30d: string | number;
  winrate_all: string | number;
  closed_trades: number;
  volume_usd: string | number;
  reliability_score: string | number;
  consistency_score?: string | number;
  active_days?: number;
  qualified: boolean;
  disqualification_reason: string | null;
  last_indexed_at: string | number | Date | null;
};

export type ProductionWallet = Wallet & {
  source: "database" | "mock";
  qualified: boolean;
  disqualificationReason?: string;
  closedTrades: number;
  volumeUsd: number;
  winrateAll: number;
  lastIndexedAt?: string;
};

export async function getLeaderboardWallets(limit = 100): Promise<ProductionWallet[]> {
  if (!env.DATABASE_URL) {
    return mockWallets();
  }

  try {
    const rows = (await getWalletScores(limit)) as WalletScoreRow[];
    return rows.map(mapScoreRowToWallet);
  } catch {
    return mockWallets();
  }
}

function mapScoreRowToWallet(row: WalletScoreRow): ProductionWallet {
  const winrate = Number(row.winrate_30d || row.winrate_all || 0);

  return {
    address: row.wallet,
    alias: `Wallet ${row.wallet.slice(0, 4)}...${row.wallet.slice(-4)}`,
    score: Number(row.score),
    winrate,
    pnl7d: 0,
    pnl30d: 0,
    profitFactor: 0,
    consistency: 0,
    drawdown: 0,
    behaviorType: "indexed",
    insiderRisk: 0,
    replicability: Number(row.reliability_score),
    holdTime: "indexed",
    trades: row.closed_trades,
    source: "database",
    qualified: row.qualified,
    disqualificationReason: row.disqualification_reason ?? undefined,
    closedTrades: row.closed_trades,
    volumeUsd: Number(row.volume_usd),
    winrateAll: Number(row.winrate_all),
    lastIndexedAt: row.last_indexed_at ? new Date(row.last_indexed_at).toISOString() : undefined,
  };
}

function mockWallets(): ProductionWallet[] {
  return wallets.map((wallet) => ({
    ...wallet,
    source: "mock",
    qualified:
      wallet.trades >= (env.MINIMUM_TRADE_THRESHOLD ?? env.MIN_CLOSED_TRADES) &&
      wallet.pnl30d >= (env.MINIMUM_VOLUME_USD ?? env.MIN_VOLUME_USD),
    disqualificationReason:
      wallet.trades < (env.MINIMUM_TRADE_THRESHOLD ?? env.MIN_CLOSED_TRADES)
        ? `closedTrades ${wallet.trades} below minimum ${env.MINIMUM_TRADE_THRESHOLD ?? env.MIN_CLOSED_TRADES}`
        : undefined,
    closedTrades: wallet.trades,
    volumeUsd: wallet.pnl30d,
    winrateAll: wallet.winrate,
  }));
}
