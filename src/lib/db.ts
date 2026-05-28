import { neon } from "@neondatabase/serverless";

import { requireEnv } from "@/lib/env";

let sqlClient: ReturnType<typeof neon> | null = null;

export function getSql() {
  if (!sqlClient) {
    sqlClient = neon(requireEnv("DATABASE_URL"));
  }

  return sqlClient;
}

export async function getWalletScores(limit = 100) {
  const sql = getSql();

  return sql`
    SELECT *
    FROM wallet_scores
    ORDER BY qualified DESC, score DESC, last_indexed_at DESC
    LIMIT ${limit}
  `;
}
