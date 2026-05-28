import { requireEnv } from "@/lib/env";
import type { RawTransactionSnapshot } from "@/server/intelligence/types";

type HeliusTransaction = {
  signature: string;
  timestamp?: number;
  [key: string]: unknown;
};

export class HeliusClient {
  private readonly apiKey: string;
  private readonly baseUrl = "https://api.helius.xyz/v0";

  constructor(apiKey = requireEnv("HELIUS_API_KEY")) {
    this.apiKey = apiKey;
  }

  async getWalletTransactions(wallet: string, limit = 100): Promise<RawTransactionSnapshot[]> {
    const url = new URL(`${this.baseUrl}/addresses/${wallet}/transactions`);
    url.searchParams.set("api-key", this.apiKey);
    url.searchParams.set("limit", String(limit));

    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Helius transaction fetch failed: ${response.status} ${response.statusText}`);
    }

    const transactions = (await response.json()) as HeliusTransaction[];

    return transactions.map((transaction) => ({
      signature: transaction.signature,
      wallet,
      blockTime: transaction.timestamp,
      provider: "helius",
      payload: transaction,
    }));
  }
}
