import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to run migrations");
}

const schemaPath = resolve(process.cwd(), "db", "schema.sql");
const schema = readFileSync(schemaPath, "utf8");
const pool = new Pool({ connectionString: databaseUrl });

async function main() {
  try {
    await pool.query(schema);
    console.log(`Applied schema from ${schemaPath}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
