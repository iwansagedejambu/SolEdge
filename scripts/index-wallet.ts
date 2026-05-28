import "dotenv/config";
import { indexWallet } from "../src/server/intelligence/index-wallet";

const wallet = process.argv[2];
const limit = Number(process.argv[3] ?? 100);

if (!wallet) {
  throw new Error("Usage: npm run index:wallet -- <wallet-address> [limit]");
}

async function main() {
  const result = await indexWallet(wallet, limit);
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
