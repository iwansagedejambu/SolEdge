import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);

  if (!payload?.walletAddress && !payload?.tokenAddress) {
    return NextResponse.json({ error: "walletAddress or tokenAddress is required" }, { status: 400 });
  }

  return NextResponse.json(
    {
      data: {
        id: `watch_${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...payload,
      },
    },
    { status: 201 },
  );
}
