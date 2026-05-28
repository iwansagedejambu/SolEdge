import { NextResponse } from "next/server";

import { env } from "@/lib/env";
import { getLeaderboardWallets } from "@/server/repositories/wallet-scores";

export async function GET() {
  const wallets = await getLeaderboardWallets();

  return NextResponse.json({
    data: wallets,
    meta: {
      source: wallets.some((wallet) => wallet.source === "database")
        ? "database-wallet-scores"
        : env.DATABASE_URL
          ? "database-wallet-scores-empty-or-unqualified"
          : "mock-fallback-awaiting-database",
      realtimeDelaySeconds: 2.8,
      minimumTradeThreshold: env.MINIMUM_TRADE_THRESHOLD ?? env.MIN_CLOSED_TRADES,
      qualificationRules: {
        closedTrades: env.MINIMUM_TRADE_THRESHOLD ?? env.MIN_CLOSED_TRADES,
        volumeUsd: env.MINIMUM_VOLUME_USD ?? env.MIN_VOLUME_USD,
        activeDays: env.MINIMUM_ACTIVE_DAYS ?? env.MIN_ACTIVE_DAYS,
      },
    },
  });
}
