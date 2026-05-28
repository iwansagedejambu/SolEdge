import { createQueue } from "@/server/queue";
import type { RawTransactionSnapshot } from "@/server/intelligence/types";

export type WalletIndexingJob = {
  wallet: string;
  limit?: number;
};

export type RawTransactionJob = {
  snapshot: RawTransactionSnapshot;
};

export const walletQueue = () => createQueue<WalletIndexingJob>("wallet-indexing");
export const rawTransactionQueue = () => createQueue<RawTransactionJob>("raw-transaction");
