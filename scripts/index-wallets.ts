import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { indexWallet } from "../src/server/intelligence/index-wallet";

const file = process.argv[2];
const limit = Number(process.argv[3] ?? 100);

if (!file) {
  throw new Error("Usage: npm run index:wallets -- <wallet-file.txt> [limit]");
}

const content = readFileSync(resolve(process.cwd(), file), "utf8");
const wallets = content
  .split(/\r?\n|,/)
  .map((wallet) => wallet.trim())
  .filter(Boolean);
const uniqueWallets = [...new Set(wallets)];
const results: Array<Record<string, unknown>> = [];

async function main() {
  for (const wallet of uniqueWallets) {
    try {
      results.push({
        status: "ok",
        ...(await indexWallet(wallet, limit)),
      });
    } catch (error) {
      results.push({
        status: "error",
        wallet,
        error: error instanceof Error ? error.message : "Unknown wallet indexing error",
      });
    }
  }

  console.log(JSON.stringify({ requested: wallets.length, results }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
