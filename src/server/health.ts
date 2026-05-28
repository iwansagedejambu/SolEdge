import { env } from "@/lib/env";
import { getDb } from "@/server/db";
import { getRedis } from "@/server/queue";

export type HealthCheck = {
  name: string;
  status: "ok" | "missing" | "error";
  latencyMs?: number;
  message?: string;
};

export async function runHealthChecks(): Promise<HealthCheck[]> {
  const checks = await Promise.all([
    withTimeout(checkDatabase(), "database"),
    withTimeout(checkRedis(), "redis"),
    withTimeout(checkHelius(), "helius"),
    withTimeout(checkDexScreener(), "dexscreener"),
  ]);
  return checks;
}

async function withTimeout(check: Promise<HealthCheck>, name: string, timeoutMs = 8_000): Promise<HealthCheck> {
  return Promise.race([
    check,
    new Promise<HealthCheck>((resolve) => {
      setTimeout(() => {
        resolve({
          name,
          status: "error",
          latencyMs: timeoutMs,
          message: `Timed out after ${timeoutMs}ms`,
        });
      }, timeoutMs);
    }),
  ]);
}

async function checkDatabase(): Promise<HealthCheck> {
  if (!env.DATABASE_URL) {
    return { name: "database", status: "missing", message: "DATABASE_URL is not set" };
  }

  const startedAt = Date.now();

  try {
    await getDb().query("SELECT 1");
    return { name: "database", status: "ok", latencyMs: Date.now() - startedAt };
  } catch (error) {
    return {
      name: "database",
      status: "error",
      latencyMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : "Unknown database error",
    };
  }
}

async function checkRedis(): Promise<HealthCheck> {
  if (!env.REDIS_URL) {
    return { name: "redis", status: "missing", message: "REDIS_URL is not set" };
  }

  const startedAt = Date.now();

  try {
    await getRedis().ping();
    return { name: "redis", status: "ok", latencyMs: Date.now() - startedAt };
  } catch (error) {
    return {
      name: "redis",
      status: "error",
      latencyMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : "Unknown redis error",
    };
  }
}

async function checkHelius(): Promise<HealthCheck> {
  if (!env.HELIUS_API_KEY) {
    return { name: "helius", status: "missing", message: "HELIUS_API_KEY is not set" };
  }

  const startedAt = Date.now();

  try {
    const url = new URL("https://api.helius.xyz/v0/addresses/11111111111111111111111111111111/transactions");
    url.searchParams.set("api-key", env.HELIUS_API_KEY);
    url.searchParams.set("limit", "1");

    const response = await fetch(url, { cache: "no-store" });

    return {
      name: "helius",
      status: response.ok ? "ok" : "error",
      latencyMs: Date.now() - startedAt,
      message: response.ok ? undefined : `Helius returned ${response.status}`,
    };
  } catch (error) {
    return {
      name: "helius",
      status: "error",
      latencyMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : "Unknown Helius error",
    };
  }
}

async function checkDexScreener(): Promise<HealthCheck> {
  const startedAt = Date.now();

  try {
    const response = await fetch(`${env.DEXSCREENER_BASE_URL}/tokens/So11111111111111111111111111111111111111112`, {
      cache: "no-store",
    });

    return {
      name: "dexscreener",
      status: response.ok ? "ok" : "error",
      latencyMs: Date.now() - startedAt,
      message: response.ok ? undefined : `DexScreener returned ${response.status}`,
    };
  } catch (error) {
    return {
      name: "dexscreener",
      status: "error",
      latencyMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : "Unknown DexScreener error",
    };
  }
}
