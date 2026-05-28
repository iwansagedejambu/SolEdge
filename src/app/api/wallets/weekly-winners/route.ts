import { NextResponse } from "next/server";

import { DexScreenerClient } from "@/server/providers/dexscreener";
import {
  getHighPerformanceCandidates,
  getHighPerformanceWallets,
  getRecentBuyTradesForWallets,
} from "@/server/repositories/intelligence-store";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const minWinrate = Number(searchParams.get("minWinrate") ?? searchParams.get("threshold") ?? 80);
  const minRoi = Number(searchParams.get("minRoi") ?? 80);
  const limit = Number(searchParams.get("limit") ?? 50);

  try {
    const wallets = await getHighPerformanceWallets(minWinrate, minRoi, Math.min(Math.max(limit, 1), 100));
    const candidates = wallets.length === 0 ? await getHighPerformanceCandidates(20) : [];
    const walletAddresses = wallets.map((wallet) => wallet.wallet);
    const buys = await getRecentBuyTradesForWallets(walletAddresses, 50);
    const dexscreener = new DexScreenerClient();
    const enrichedBuys = await Promise.all(
      buys.map(async (buy) => {
        try {
          return {
            buy,
            liquidity: await dexscreener.getLiquidity(buy.token),
          };
        } catch {
          return {
            buy,
            liquidity: null,
          };
        }
      }),
    );

    return NextResponse.json({
      data: {
        wallets: wallets.map((wallet) => ({
          address: wallet.wallet,
          score: Number(wallet.score),
          winrate7d: Number(wallet.winrate_7d),
          winrate30d: Number(wallet.winrate_30d),
          winrateAll: Number(wallet.winrate_all),
          closedTrades: wallet.closed_trades,
          volumeUsd: Number(wallet.volume_usd),
          averageRoiPercent: Number(wallet.avg_roi_percent),
          maxRoiPercent: Number(wallet.max_roi_percent),
          reliabilityScore: Number(wallet.reliability_score),
          qualified: wallet.qualified,
          disqualificationReason: wallet.disqualification_reason,
          lastIndexedAt: wallet.last_indexed_at,
        })),
        candidates: candidates.map((wallet) => ({
          address: wallet.wallet,
          score: Number(wallet.score),
          winrate7d: Number(wallet.winrate_7d),
          winrate30d: Number(wallet.winrate_30d),
          winrateAll: Number(wallet.winrate_all),
          closedTrades: wallet.closed_trades,
          volumeUsd: Number(wallet.volume_usd),
          averageRoiPercent: Number(wallet.avg_roi_percent),
          maxRoiPercent: Number(wallet.max_roi_percent),
          qualified: wallet.qualified,
          disqualificationReason: wallet.disqualification_reason,
          lastIndexedAt: wallet.last_indexed_at,
        })),
        buys: enrichedBuys.map(({ buy, liquidity }) => ({
          wallet: buy.wallet,
          token: buy.token,
          amountToken: Number(buy.amount_token),
          amountUsd: Number(buy.amount_usd),
          priceUsd: Number(buy.price_usd),
          txHash: buy.tx_hash,
          timestamp: buy.timestamp,
          liquidityUsd: liquidity?.liquidityUsd ?? 0,
          volume24hUsd: liquidity?.volume24hUsd ?? 0,
          pairAddress: liquidity?.pairAddress,
        })),
      },
      meta: {
        source: "helius-indexed-wallet-scores-and-dexscreener-liquidity",
        minWinrate,
        minRoi,
        rule: "max(winrate_7d, winrate_30d, winrate_all) >= minWinrate AND average closed-position ROI >= minRoi",
        emptyReason:
          wallets.length === 0
            ? "No indexed wallet currently has enough closed positions with WR >= minWinrate and average ROI >= minRoi"
            : undefined,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load weekly winners",
      },
      { status: 500 },
    );
  }
}
