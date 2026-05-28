import "dotenv/config";

import { runHealthChecks } from "../src/server/health";
import { env } from "../src/lib/env";

async function main() {
  const checks = await runHealthChecks();
  const missingRequired = [
    ["DATABASE_URL", env.DATABASE_URL],
    ["REDIS_URL", env.REDIS_URL],
    ["HELIUS_API_KEY", env.HELIUS_API_KEY],
    ["BIRDEYE_API_KEY", env.BIRDEYE_API_KEY],
    ["INDEXER_API_TOKEN", env.INDEXER_API_TOKEN],
  ].filter(([, value]) => !value);

  const payload = {
    ready: checks.every((check) => check.status === "ok") && missingRequired.length === 0,
    missingRequired: missingRequired.map(([name]) => name),
    checks,
  };

  console.log(JSON.stringify(payload, null, 2));

  if (!payload.ready) {
    process.exit(1);
  }

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
