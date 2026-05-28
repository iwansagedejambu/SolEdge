import { requireEnv } from "@/lib/env";
import type { TokenPricePoint } from "@/server/intelligence/types";

export class BirdeyeClient {
  private readonly apiKey: string;
  private readonly baseUrl = "https://public-api.birdeye.so";

  constructor(apiKey = requireEnv("BIRDEYE_API_KEY")) {
    this.apiKey = apiKey;
  }

  async getHistoricalPrice(token: string, timestamp: Date): Promise<TokenPricePoint> {
    const url = new URL(`${this.baseUrl}/defi/history_price`);
    url.searchParams.set("address", token);
    url.searchParams.set("address_type", "token");
    url.searchParams.set("type", "1m");
    url.searchParams.set("time_from", String(Math.floor(timestamp.getTime() / 1000)));
    url.searchParams.set("time_to", String(Math.floor(timestamp.getTime() / 1000) + 60));

    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        "X-API-KEY": this.apiKey,
        "x-chain": "solana",
      },
    });

    if (!response.ok) {
      throw new Error(`Birdeye price fetch failed: ${response.status} ${response.statusText}`);
    }

    const body = (await response.json()) as { data?: { items?: Array<{ value?: number }> } };
    const priceUsd = body.data?.items?.[0]?.value;

    if (!priceUsd) {
      throw new Error(`Birdeye returned no price for ${token}`);
    }

    return { token, priceUsd, timestamp };
  }
}
