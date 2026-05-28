import { HeliusClient } from "@/server/providers/helius";
import { parseHeliusSwap } from "@/server/intelligence/parser";
import { reconstructClosedPositions } from "@/server/intelligence/position-engine";
import { calculateWalletScore } from "@/server/intelligence/scoring";
import {
  getWalletTrades,
  replaceClosedPositions,
  saveNormalizedTrades,
  saveRawTransactions,
  upsertWallet,
  upsertWalletScore,
} from "@/server/repositories/intelligence-store";

export type IndexWalletResult = {
  wallet: string;
  fetchedTransactions: number;
  insertedRawTransactions: number;
  parsedTrades: number;
  insertedTrades: number;
  closedPositions: number;
  winrateAll: number;
  qualified: boolean;
  disqualificationReason?: string;
};

export async function indexWallet(wallet: string, limit = 100): Promise<IndexWalletResult> {
  await upsertWallet(wallet);

  const snapshots = await new HeliusClient().getWalletTransactions(wallet, limit);
  const insertedRawTransactions = await saveRawTransactions(snapshots);
  const parsedTrades = snapshots.flatMap(parseHeliusSwap);
  const insertedTrades = await saveNormalizedTrades(parsedTrades);
  const allTrades = await getWalletTrades(wallet);
  const closedPositions = reconstructClosedPositions(allTrades);
  await replaceClosedPositions(wallet, closedPositions);

  const score = calculateWalletScore(wallet, closedPositions);
  await upsertWalletScore(score);

  return {
    wallet,
    fetchedTransactions: snapshots.length,
    insertedRawTransactions,
    parsedTrades: parsedTrades.length,
    insertedTrades,
    closedPositions: closedPositions.length,
    winrateAll: score.winrateAll,
    qualified: score.qualified,
    disqualificationReason: score.disqualificationReason,
  };
}
