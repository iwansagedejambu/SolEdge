import { DexScreenerClient } from "@/server/providers/dexscreener";

export async function fetchLiquidity(token: string) {
  return new DexScreenerClient().getLiquidity(token);
}
