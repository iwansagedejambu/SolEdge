import { NextResponse } from "next/server";

import { reconstructClosedPositions } from "@/server/intelligence/position-engine";
import { calculateWalletScore } from "@/server/intelligence/scoring";
import { sampleTrades, sampleWallet } from "@/server/intelligence/sample";

export async function GET() {
  const closedPositions = reconstructClosedPositions(sampleTrades);
  const score = calculateWalletScore(
    sampleWallet,
    closedPositions,
    {
      minClosedTrades: 50,
      minVolumeUsd: 10000,
      minActiveDays: 14,
    },
    new Date("2026-05-28T00:00:00.000Z"),
  );

  return NextResponse.json({
    dataSource: "reconstructed-closed-positions",
    formula: "winningClosedTrades / totalClosedTrades * 100",
    sample: {
      trades: sampleTrades,
      closedPositions,
      score,
    },
    productionRules: {
      onlyClosedPositionsCount: true,
      openPositionsIgnored: true,
      dustTradesIgnoredBelowUsd: 1,
      minimumQualification: {
        closedTrades: 50,
        volumeUsd: 10000,
        activeDays: 14,
      },
    },
  });
}
