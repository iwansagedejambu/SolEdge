import { z } from "zod";

function normalizeRedisUrl(value: unknown) {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim().replace(/^["']|["']$/g, "");
  const embeddedUrl = trimmed.match(/redis(?:s)?:\/\/[^\s]+$/)?.[0];

  return embeddedUrl ?? trimmed;
}

const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("BEST WINRATE"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_WS_URL: z.string().url().default("ws://localhost:3001"),
  DATABASE_URL: z.string().url().optional(),
  POSTGRES_URL: z.string().url().optional(),
  POSTGRES_PRISMA_URL: z.string().url().optional(),
  POSTGRES_URL_NON_POOLING: z.string().url().optional(),
  REDIS_URL: z.preprocess(normalizeRedisUrl, z.string().url().optional()),
  HELIUS_API_KEY: z.string().optional(),
  HELIUS_RPC: z.string().url().optional(),
  BIRDEYE_API_KEY: z.string().optional(),
  DEXSCREENER_BASE_URL: z.string().url().default("https://api.dexscreener.com/latest/dex"),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET: z.string().optional(),
  R2_PUBLIC_URL: z.string().url().optional(),
  R2_ENDPOINT: z.string().url().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  DISCORD_WEBHOOK_URL: z.string().url().optional(),
  JWT_SECRET: z.string().optional(),
  INDEXER_API_TOKEN: z.string().optional(),
  RATE_LIMIT_WINDOW: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  INGESTION_CONCURRENCY: z.coerce.number().int().positive().default(5),
  SCORING_CONCURRENCY: z.coerce.number().int().positive().default(3),
  MIN_CLOSED_TRADES: z.coerce.number().int().positive().default(50),
  MIN_VOLUME_USD: z.coerce.number().positive().default(10000),
  MIN_ACTIVE_DAYS: z.coerce.number().int().positive().default(14),
  MINIMUM_TRADE_THRESHOLD: z.coerce.number().int().positive().optional(),
  MINIMUM_VOLUME_USD: z.coerce.number().positive().optional(),
  MINIMUM_ACTIVE_DAYS: z.coerce.number().int().positive().optional(),
});

export const env = envSchema.parse(process.env);

export function requireEnv(
  name:
    | "DATABASE_URL"
    | "REDIS_URL"
    | "HELIUS_API_KEY"
    | "BIRDEYE_API_KEY"
    | "R2_ENDPOINT"
    | "R2_ACCESS_KEY_ID"
    | "R2_SECRET_ACCESS_KEY"
    | "R2_BUCKET",
) {
  const value = env[name];

  if (!value) {
    throw new Error(`${name} is required for this production operation`);
  }

  return value;
}
