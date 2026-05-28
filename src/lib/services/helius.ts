import { HeliusClient } from "@/server/providers/helius";

export async function fetchWalletTransactions(wallet: string, limit = 100) {
  return new HeliusClient().getWalletTransactions(wallet, limit);
}
