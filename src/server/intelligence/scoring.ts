import { env } from "@/lib/env";
import type { ClosedPosition, WalletScore } from "@/server/intelligence/types";

export type ScoringConfig = {
  minClosedTrades: number;
  minVolumeUsd: number;
  minActiveDays: number;
};

export const defaultScoringConfig: ScoringConfig = {
  minClosedTrades: env.MIN_CLOSED_TRADES,
  minVolumeUsd: env.MIN_VOLUME_USD,
  minActiveDays: env.MIN_ACTIVE_DAYS,
};

export function calculateWalletScore(
  wallet: string,
  positions: ClosedPosition[],
  config: ScoringConfig = defaultScoringConfig,
  now = new Date(),
): WalletScore {
  const walletPositions = positions
    .filter((position) => position.wallet === wallet)
    .sort((a, b) => a.closedAt.getTime() - b.closedAt.getTime());

  const closedTrades = walletPositions.length;
  const volumeUsd = walletPositions.reduce((sum, position) => sum + position.entryUsd + position.exitUsd, 0);
  const activeDays = countActiveDays(walletPositions);
  const winrateAll = calculateWinrate(walletPositions);
  const winrate7d = calculateWinrate(filterByDays(walletPositions, 7, now));
  const winrate30d = calculateWinrate(filterByDays(walletPositions, 30, now));
  const consistencyScore = calculateConsistencyScore(walletPositions);
  const reliabilityScore = calculateReliabilityScore({ closedTrades, volumeUsd, activeDays }, config);
  const normalizedWinrate = clamp(winrate30d || winrateAll, 0, 100) / 100;
  const pnlConsistency = consistencyScore / 100;
  const liquidityQuality = clamp(volumeUsd / 100_000, 0, 1);
  const tradeCount = clamp(closedTrades / 200, 0, 1);
  const riskControl = calculateRiskControl(walletPositions) / 100;
  const score = (normalizedWinrate * 0.35 + pnlConsistency * 0.25 + liquidityQuality * 0.15 + tradeCount * 0.15 + riskControl * 0.1) * 100;
  const disqualificationReason = getDisqualificationReason({ closedTrades, volumeUsd, activeDays }, config);

  return {
    wallet,
    winrate7d,
    winrate30d,
    winrateAll,
    closedTrades,
    volumeUsd,
    activeDays,
    consistencyScore,
    reliabilityScore,
    score: Number(score.toFixed(2)),
    qualified: !disqualificationReason,
    disqualificationReason,
    lastIndexedAt: now,
  };
}

export function calculateWinrate(positions: ClosedPosition[]) {
  if (positions.length === 0) {
    return 0;
  }

  const wins = positions.filter((position) => position.win).length;
  return Number(((wins / positions.length) * 100).toFixed(2));
}

function filterByDays(positions: ClosedPosition[], days: number, now: Date) {
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return positions.filter((position) => position.closedAt.getTime() >= cutoff);
}

function calculateConsistencyScore(positions: ClosedPosition[]) {
  if (positions.length === 0) {
    return 0;
  }

  const profitableDays = new Set(
    positions
      .filter((position) => position.realizedPnlUsd > 0)
      .map((position) => position.closedAt.toISOString().slice(0, 10)),
  ).size;
  const activeDays = countActiveDays(positions);

  return Number(((profitableDays / Math.max(activeDays, 1)) * 100).toFixed(2));
}

function calculateReliabilityScore(
  stats: { closedTrades: number; volumeUsd: number; activeDays: number },
  config: ScoringConfig,
) {
  const tradeComponent = clamp(stats.closedTrades / config.minClosedTrades, 0, 1) * 40;
  const volumeComponent = clamp(stats.volumeUsd / config.minVolumeUsd, 0, 1) * 35;
  const activeDaysComponent = clamp(stats.activeDays / config.minActiveDays, 0, 1) * 25;

  return Number((tradeComponent + volumeComponent + activeDaysComponent).toFixed(2));
}

function calculateRiskControl(positions: ClosedPosition[]) {
  if (positions.length === 0) {
    return 0;
  }

  const losses = positions.filter((position) => position.realizedPnlUsd < 0);
  const grossLoss = Math.abs(losses.reduce((sum, position) => sum + position.realizedPnlUsd, 0));
  const grossVolume = positions.reduce((sum, position) => sum + position.entryUsd, 0);

  return Number((100 - clamp(grossLoss / Math.max(grossVolume, 1), 0, 1) * 100).toFixed(2));
}

function countActiveDays(positions: ClosedPosition[]) {
  return new Set(positions.map((position) => position.closedAt.toISOString().slice(0, 10))).size;
}

function getDisqualificationReason(
  stats: { closedTrades: number; volumeUsd: number; activeDays: number },
  config: ScoringConfig,
) {
  if (stats.closedTrades < config.minClosedTrades) {
    return `closedTrades ${stats.closedTrades} below minimum ${config.minClosedTrades}`;
  }

  if (stats.volumeUsd < config.minVolumeUsd) {
    return `volumeUsd ${stats.volumeUsd.toFixed(2)} below minimum ${config.minVolumeUsd}`;
  }

  if (stats.activeDays < config.minActiveDays) {
    return `activeDays ${stats.activeDays} below minimum ${config.minActiveDays}`;
  }

  return undefined;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
