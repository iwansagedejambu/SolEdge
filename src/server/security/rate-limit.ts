import { env } from "@/lib/env";
import { getRedis } from "@/server/queue";

const memoryHits = new Map<string, { count: number; expiresAt: number }>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetSeconds: number;
};

export async function rateLimit(key: string, max = env.RATE_LIMIT_MAX, windowSeconds = env.RATE_LIMIT_WINDOW): Promise<RateLimitResult> {
  if (env.REDIS_URL) {
    try {
      const redis = getRedis();
      const redisKey = `rate-limit:${key}`;
      const count = await redis.incr(redisKey);

      if (count === 1) {
        await redis.expire(redisKey, windowSeconds);
      }

      const ttl = await redis.ttl(redisKey);

      return {
        allowed: count <= max,
        remaining: Math.max(0, max - count),
        resetSeconds: ttl > 0 ? ttl : windowSeconds,
      };
    } catch {
      return memoryRateLimit(key, max, windowSeconds);
    }
  }

  return memoryRateLimit(key, max, windowSeconds);
}

function memoryRateLimit(key: string, max: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  const existing = memoryHits.get(key);

  if (!existing || existing.expiresAt <= now) {
    memoryHits.set(key, { count: 1, expiresAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: max - 1, resetSeconds: windowSeconds };
  }

  existing.count += 1;

  return {
    allowed: existing.count <= max,
    remaining: Math.max(0, max - existing.count),
    resetSeconds: Math.ceil((existing.expiresAt - now) / 1000),
  };
}

export function getClientIp(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export function isIndexerAuthorized(request: Request) {
  if (!env.INDEXER_API_TOKEN) {
    return true;
  }

  return request.headers.get("x-indexer-token") === env.INDEXER_API_TOKEN;
}
