import { NextResponse } from "next/server";

import { feedEvents } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    data: feedEvents,
    meta: {
      transport: "websocket-ready",
      simulated: true,
      latencySeconds: 2.8,
    },
  });
}
