import { NextResponse } from "next/server";

import { HeliusClient } from "@/server/providers/helius";

type HeliusWalletApiProps = {
  params: Promise<{ address: string }>;
};

export async function GET(request: Request, { params }: HeliusWalletApiProps) {
  const { address } = await params;
  const limit = Number(new URL(request.url).searchParams.get("limit") ?? 25);

  try {
    const client = new HeliusClient();
    const transactions = await client.getWalletTransactions(decodeURIComponent(address), Math.min(limit, 100));

    return NextResponse.json({
      data: transactions,
      meta: {
        provider: "helius",
        stored: false,
        nextStep: "enqueue raw transactions for parser worker",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown Helius ingestion error",
        requiredEnv: "HELIUS_API_KEY",
      },
      { status: 503 },
    );
  }
}
