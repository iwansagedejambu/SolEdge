import { NextResponse } from "next/server";

import { indexWallet } from "@/server/intelligence/index-wallet";
import { getClientIp, isIndexerAuthorized, rateLimit } from "@/server/security/rate-limit";

export async function POST(request: Request) {
  if (!isIndexerAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limitResult = await rateLimit(`index-wallet:${getClientIp(request)}`, 20, 60);

  if (!limitResult.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded",
        resetSeconds: limitResult.resetSeconds,
      },
      {
        status: 429,
        headers: {
          "x-ratelimit-remaining": String(limitResult.remaining),
          "x-ratelimit-reset": String(limitResult.resetSeconds),
        },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const wallet = body?.wallet;
  const limit = Number(body?.limit ?? 100);

  if (!wallet || typeof wallet !== "string") {
    return NextResponse.json({ error: "wallet is required" }, { status: 400 });
  }

  try {
    const result = await indexWallet(wallet, Math.min(Math.max(limit, 1), 1000));
    return NextResponse.json({ data: result });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown wallet indexing error",
      },
      { status: 500 },
    );
  }
}
