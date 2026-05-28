import { Pool } from "pg";

import { requireEnv } from "@/lib/env";

let pool: Pool | null = null;

export function getDb() {
  if (!pool) {
    pool = new Pool({
      connectionString: requireEnv("DATABASE_URL"),
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }

  return pool;
}
