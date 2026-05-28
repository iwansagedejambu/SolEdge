import { Queue } from "bullmq";
import IORedis from "ioredis";

import { requireEnv } from "@/lib/env";

let redis: IORedis | null = null;

export function getRedis() {
  if (!redis) {
    redis = new IORedis(requireEnv("REDIS_URL"), {
      maxRetriesPerRequest: null,
    });
  }

  return redis;
}

export function createQueue<T>(name: string) {
  return new Queue<T>(name, {
    connection: {
      url: requireEnv("REDIS_URL"),
      maxRetriesPerRequest: null,
    },
  });
}
