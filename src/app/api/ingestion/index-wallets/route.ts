import { NextResponse } from "next/server";

import { indexWallet } from "@/server/intelligence/index-wallet";
import { getClientIp, isIndexerAuthorized, rateLimit } from "@/server/security/rate-limit";

export async function POST(request: Request) {
  if (!isIndexerAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limitResult = await rateLimit(`index-wallets:${getClientIp(request)}`, 5, 60);

  if (!limitResult.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded", resetSeconds: limitResult.resetSeconds }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const wallets: string[] = Array.isArray(body?.wallets)
    ? body.wallets.filter((wallet: unknown): wallet is string => typeof wallet === "string" && wallet.trim().length > 0)
    : [];
  const limit = Number(body?.limit ?? 100);

  if (wallets.length === 0) {
    return NextResponse.json({ error: "wallets array is required" }, { status: 400 });
  }

  const uniqueWallets = [...new Set(wallets.map((wallet: string) => wallet.trim()))].slice(0, 50);
  const results: Array<Record<string, unknown>> = [];

  for (const wallet of uniqueWallets) {
    try {
      results.push({
        status: "ok",
        ...(await indexWallet(wallet, Math.min(Math.max(limit, 1), 1000))),
      });
    } catch (error) {
      results.push({
        status: "error",
        wallet,
        error: error instanceof Error ? error.message : "Unknown wallet indexing error",
      });
    }
  }

  return NextResponse.json({
    data: {
      requested: wallets.length,
      indexed: results.filter((result) => result.status === "ok").length,
      failed: results.filter((result) => result.status === "error").length,
      results,
    },
  });
}
