import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);

  if (!payload?.name || !payload?.trigger) {
    return NextResponse.json({ error: "Alert name and trigger are required" }, { status: 400 });
  }

  return NextResponse.json(
    {
      data: {
        id: `alert_${Date.now()}`,
        delivered: false,
        status: "active",
        ...payload,
      },
    },
    { status: 201 },
  );
}
