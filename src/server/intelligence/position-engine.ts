import type { ClosedPosition, NormalizedTrade } from "@/server/intelligence/types";

type OpenLot = {
  amountToken: number;
  remainingToken: number;
  entryUsd: number;
  openedAt: Date;
};

export type PositionEngineOptions = {
  dustUsd?: number;
};

export function reconstructClosedPositions(
  trades: NormalizedTrade[],
  options: PositionEngineOptions = {},
): ClosedPosition[] {
  const dustUsd = options.dustUsd ?? 1;
  const openLots = new Map<string, OpenLot[]>();
  const closedPositions: ClosedPosition[] = [];

  const sortedTrades = [...trades]
    .filter((trade) => trade.amountUsd >= dustUsd)
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  for (const trade of sortedTrades) {
    const key = `${trade.wallet}:${trade.token}`;
    const lots = openLots.get(key) ?? [];

    if (trade.side === "buy") {
      lots.push({
        amountToken: trade.amountToken,
        remainingToken: trade.amountToken,
        entryUsd: trade.amountUsd,
        openedAt: trade.timestamp,
      });
      openLots.set(key, lots);
      continue;
    }

    let remainingSellToken = trade.amountToken;
    const sellUsdPerToken = trade.amountUsd / trade.amountToken;
    let matchedEntryUsd = 0;
    let matchedExitUsd = 0;
    let openedAt: Date | undefined;
    let earliestOpenTime = Number.POSITIVE_INFINITY;

    while (remainingSellToken > 0 && lots.length > 0) {
      const lot = lots[0];
      const matchedToken = Math.min(remainingSellToken, lot.remainingToken);
      const entryUsdPerToken = lot.entryUsd / lot.amountToken;
      const entryUsd = matchedToken * entryUsdPerToken;
      const exitUsd = matchedToken * sellUsdPerToken;

      matchedEntryUsd += entryUsd;
      matchedExitUsd += exitUsd;

      if (lot.openedAt.getTime() < earliestOpenTime) {
        earliestOpenTime = lot.openedAt.getTime();
        openedAt = lot.openedAt;
      }

      lot.remainingToken -= matchedToken;
      remainingSellToken -= matchedToken;

      if (lot.remainingToken <= 0.000000001) {
        lots.shift();
      }
    }

    if (matchedEntryUsd > 0 && openedAt) {
      const realizedPnlUsd = matchedExitUsd - matchedEntryUsd;

      closedPositions.push({
        wallet: trade.wallet,
        token: trade.token,
        entryUsd: matchedEntryUsd,
        exitUsd: matchedExitUsd,
        realizedPnlUsd,
        roiPercent: matchedEntryUsd > 0 ? (realizedPnlUsd / matchedEntryUsd) * 100 : 0,
        holdingMinutes: Math.max(0, Math.round((trade.timestamp.getTime() - openedAt.getTime()) / 60_000)),
        openedAt,
        closedAt: trade.timestamp,
        win: realizedPnlUsd > 0,
      });
    }

    openLots.set(key, lots);
  }

  return closedPositions;
}
