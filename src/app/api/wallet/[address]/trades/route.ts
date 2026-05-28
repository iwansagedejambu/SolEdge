import { NextResponse } from "next/server";

import { findWallet, trades } from "@/lib/mock-data";
import { env } from "@/lib/env";
import { getWalletScore, getWalletTrades } from "@/server/repositories/intelligence-store";

type WalletTradesApiProps = {
  params: Promise<{ address: string }>;
};

export async function GET(_request: Request, { params }: WalletTradesApiProps) {
  const { address } = await params;
  const decodedAddress = decodeURIComponent(address);

  if (env.DATABASE_URL) {
    const dbTrades = await getWalletTrades(decodedAddress);

    if (dbTrades.length > 0) {
      return NextResponse.json({
        data: dbTrades,
        meta: {
          wallet: decodedAddress,
          total: dbTrades.length,
          source: "database-wallet-trades",
        },
      });
    }

    const score = await getWalletScore(decodedAddress);

    if (score) {
      return NextResponse.json({
        data: [],
        meta: {
          wallet: decodedAddress,
          total: 0,
          source: "database-wallet-trades",
        },
      });
    }
  }

  const wallet = findWallet(decodedAddress);

  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: trades,
    meta: {
      wallet: wallet.address,
      total: trades.length,
      source: "mock-fallback-awaiting-index",
    },
  });
}
