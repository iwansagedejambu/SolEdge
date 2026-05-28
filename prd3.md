# Production Environment Configuration

## Install Required Packages

```bash
npm install @neondatabase/serverless drizzle-orm drizzle-kit
npm install @aws-sdk/client-s3
npm install ws ioredis bullmq
npm install zod dotenv
npm install axios
```

---

# ENV Configuration

Buat file:

```text
.env.local
```

Isi:

```env
# =========================
# APP
# =========================

NEXT_PUBLIC_APP_NAME=BEST WINRATE
NEXT_PUBLIC_APP_URL=http://localhost:3000

NODE_ENV=development

# =========================
# NEON DATABASE
# =========================

DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require

# Optional direct URLs
POSTGRES_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
POSTGRES_PRISMA_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
POSTGRES_URL_NON_POOLING=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require

# =========================
# CLOUDFLARE R2
# =========================

R2_ACCOUNT_ID=YOUR_R2_ACCOUNT_ID
R2_ACCESS_KEY_ID=YOUR_R2_ACCESS_KEY
R2_SECRET_ACCESS_KEY=YOUR_R2_SECRET
R2_BUCKET=bestwinrate-storage

R2_PUBLIC_URL=https://pub-xxxxxxxx.r2.dev

# S3 Compatible Endpoint
R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com

# =========================
# REDIS / QUEUE
# =========================

REDIS_URL=redis://default:PASSWORD@HOST:6379

# =========================
# HELIUS
# =========================

HELIUS_API_KEY=YOUR_HELIUS_API_KEY
HELIUS_RPC=https://mainnet.helius-rpc.com/?api-key=YOUR_HELIUS_API_KEY

# =========================
# BIRDEYE
# =========================

BIRDEYE_API_KEY=YOUR_BIRDEYE_API_KEY

# =========================
# DEXSCREENER
# =========================

DEXSCREENER_BASE_URL=https://api.dexscreener.com/latest/dex

# =========================
# REALTIME
# =========================

NEXT_PUBLIC_WS_URL=ws://localhost:3001

# =========================
# ALERTS
# =========================

TELEGRAM_BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN
DISCORD_WEBHOOK_URL=YOUR_DISCORD_WEBHOOK

# =========================
# AUTH
# =========================

JWT_SECRET=CHANGE_THIS_SECRET

# =========================
# RATE LIMIT
# =========================

RATE_LIMIT_WINDOW=60
RATE_LIMIT_MAX=100

# =========================
# INDEXING
# =========================

MINIMUM_TRADE_THRESHOLD=50
MINIMUM_VOLUME_USD=10000
MINIMUM_ACTIVE_DAYS=14
```

---

# Neon Database Integration

## Create Database Client

File:

```text
src/lib/db.ts
```

```ts
import { neon } from "@neondatabase/serverless"

export const sql = neon(process.env.DATABASE_URL!)
```

---

# Example Wallet Query

```ts
import { sql } from "@/lib/db"

export async function getWallets() {
  return await sql`
    SELECT *
    FROM wallet_scores
    ORDER BY score DESC
    LIMIT 100
  `
}
```

---

# Cloudflare R2 Integration

## Create R2 Client

File:

```text
src/lib/r2.ts
```

```ts
import { S3Client } from "@aws-sdk/client-s3"

export const r2 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})
```

---

# Example Upload Snapshot

```ts
import { PutObjectCommand } from "@aws-sdk/client-s3"
import { r2 } from "@/lib/r2"

export async function uploadSnapshot(
  key: string,
  data: unknown
) {
  return await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
      Body: JSON.stringify(data),
      ContentType: "application/json",
    })
  )
}
```

---

# Real Wallet Pipeline

## Replace Mock Data

REMOVE:

```text
src/lib/mock-data.ts
```

REPLACE WITH:

```text
src/lib/services/
```

Structure:

```text
services/
  helius.ts
  birdeye.ts
  dexscreener.ts
  wallet-engine.ts
  scoring-engine.ts
  realtime.ts
```

---

# Helius Integration

File:

```text
src/lib/services/helius.ts
```

```ts
export async function fetchWalletTransactions(
  wallet: string
) {
  const response = await fetch(
    `https://api.helius.xyz/v0/addresses/${wallet}/transactions?api-key=${process.env.HELIUS_API_KEY}`
  )

  return response.json()
}
```

---

# Realtime Feed

## WebSocket Server

Folder:

```text
worker/realtime-server.ts
```

```ts
import { WebSocketServer } from "ws"

const wss = new WebSocketServer({
  port: 3001,
})

wss.on("connection", (ws) => {
  ws.send(
    JSON.stringify({
      type: "CONNECTED",
    })
  )
})
```

---

# Queue System

## BullMQ

File:

```text
src/lib/queue.ts
```

```ts
import { Queue } from "bullmq"
import IORedis from "ioredis"

const connection = new IORedis(
  process.env.REDIS_URL!
)

export const walletQueue = new Queue(
  "wallet-indexing",
  { connection }
)
```

---

# Wallet Scoring Rules

## VALID WINRATE

```ts
winrate =
  winningClosedTrades /
  totalClosedTrades * 100
```

## Qualification Rules

```ts
qualified =
  closedTrades >= 50 &&
  volumeUsd >= 10000 &&
  activeDays >= 14
```

---

# Production Tables

## wallet_scores

```sql
CREATE TABLE wallet_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  wallet TEXT UNIQUE NOT NULL,

  score NUMERIC DEFAULT 0,

  winrate_7d NUMERIC DEFAULT 0,
  winrate_30d NUMERIC DEFAULT 0,
  winrate_all NUMERIC DEFAULT 0,

  closed_trades INTEGER DEFAULT 0,

  volume_usd NUMERIC DEFAULT 0,

  reliability_score NUMERIC DEFAULT 0,

  last_indexed_at BIGINT,

  created_at TIMESTAMP DEFAULT NOW()
);
```

---

# Recommended Deployment

## Frontend

Vercel

## Worker/API

Railway

## Database

Neon

## Storage

Cloudflare R2

## DNS

Cloudflare

## Queue

Redis Cloud

---

# Important Production Rules

## NEVER:

* calculate winrate from open trades
* rank wallets below minimum threshold
* trust raw swap count
* use hardcoded pnl

## ALWAYS:

* reconstruct positions
* use realized pnl
* store indexing timestamps
* cache token prices
* validate liquidity
