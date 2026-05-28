import { NextResponse } from "next/server";

import { findToken, tokenIntel } from "@/lib/mock-data";

type TokenApiProps = {
  params: Promise<{ address: string }>;
};

export async function GET(_request: Request, { params }: TokenApiProps) {
  const { address } = await params;
  const token = findToken(decodeURIComponent(address));

  if (!token) {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: token,
    meta: {
      relatedTokens: tokenIntel.filter((item) => item.symbol !== token.symbol).slice(0, 3),
    },
  });
}
