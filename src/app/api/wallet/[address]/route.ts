import { NextResponse } from "next/server";

import { findWallet, pnlCurve, scoreHistory, winrateTrend } from "@/lib/mock-data";
import { env } from "@/lib/env";
import { getClosedPositions, getWalletScore } from "@/server/repositories/intelligence-store";

type WalletApiProps = {
  params: Promise<{ address: string }>;
};

export async function GET(_request: Request, { params }: WalletApiProps) {
  const { address } = await params;
  const decodedAddress = decodeURIComponent(address);

  if (env.DATABASE_URL) {
    const score = await getWalletScore(decodedAddress);

    if (score) {
      const closedPositions = await getClosedPositions(decodedAddress);

      return NextResponse.json({
        data: {
          address: decodedAddress,
          score: Number(score.score),
          winrate7d: Number(score.winrate_7d),
          winrate30d: Number(score.winrate_30d),
          winrateAll: Number(score.winrate_all),
          closedTrades: score.closed_trades,
          volumeUsd: Number(score.volume_usd),
          activeDays: score.active_days,
          consistencyScore: Number(score.consistency_score),
          reliabilityScore: Number(score.reliability_score),
          qualified: score.qualified,
          disqualificationReason: score.disqualification_reason,
          lastIndexedAt: score.last_indexed_at,
          closedPositions,
        },
        meta: {
          source: "database-wallet-scores",
          winrateFormula: "winningClosedTrades / totalClosedTrades * 100",
        },
      });
    }
  }

  const wallet = findWallet(decodedAddress);

  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      ...wallet,
      analytics: {
        pnlCurve,
        scoreHistory,
        winrateTrend,
      },
    },
    meta: {
      source: "mock-fallback-awaiting-index",
    },
  });
}
