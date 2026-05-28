import { NextResponse } from "next/server";

import { env } from "@/lib/env";

export async function GET() {
  const required = {
    DATABASE_URL: Boolean(env.DATABASE_URL),
    REDIS_URL: Boolean(env.REDIS_URL),
    HELIUS_API_KEY: Boolean(env.HELIUS_API_KEY),
    BIRDEYE_API_KEY: Boolean(env.BIRDEYE_API_KEY),
    INDEXER_API_TOKEN: Boolean(env.INDEXER_API_TOKEN),
  };
  const recommended = {
    R2_ENDPOINT: Boolean(env.R2_ENDPOINT),
    R2_BUCKET: Boolean(env.R2_BUCKET),
    TELEGRAM_BOT_TOKEN: Boolean(env.TELEGRAM_BOT_TOKEN),
    DISCORD_WEBHOOK_URL: Boolean(env.DISCORD_WEBHOOK_URL),
  };
  const ready = Object.values(required).every(Boolean);

  return NextResponse.json(
    {
      ready,
      required,
      recommended,
      deployment: {
        frontend: "Vercel",
        worker: "Railway",
        database: "Neon/PostgreSQL",
        cache: "Redis",
      },
    },
    { status: ready ? 200 : 503 },
  );
}
