import { env } from "@/lib/env";
import type { LiquiditySnapshot } from "@/server/intelligence/types";

type DexPair = {
  pairAddress?: string;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
};

export class DexScreenerClient {
  private cache = new Map<string, LiquiditySnapshot>();

  async getLiquidity(token: string): Promise<LiquiditySnapshot> {
    const cached = this.cache.get(token);

    if (cached) {
      return cached;
    }

    const response = await fetch(`${env.DEXSCREENER_BASE_URL}/tokens/${token}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`DexScreener liquidity fetch failed: ${response.status} ${response.statusText}`);
    }

    const body = (await response.json()) as { pairs?: DexPair[] };
    const topPair = [...(body.pairs ?? [])].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];

    const snapshot = {
      token,
      liquidityUsd: topPair?.liquidity?.usd ?? 0,
      volume24hUsd: topPair?.volume?.h24 ?? 0,
      pairAddress: topPair?.pairAddress,
    };

    this.cache.set(token, snapshot);

    return snapshot;
  }
}
