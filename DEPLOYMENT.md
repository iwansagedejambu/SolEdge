# Production Deployment

## What Is Real

- Wallet indexing uses Helius, PostgreSQL, FIFO position reconstruction, and `wallet_scores`.
- `/api/wallets` reads database scores first.
- `/api/wallets/weekly-winners` shows wallets with `winrate_7d > 75` and their latest buy updates.
- `/api/ingestion/index-wallet` can index a wallet from the UI or CLI.

## Required Services

- Frontend: Vercel
- Worker / realtime server: Railway
- Database: Neon or PostgreSQL
- Queue/cache: Redis Cloud
- Optional storage: Cloudflare R2

## Required Environment Variables

Set these in Vercel and Railway:

- `DATABASE_URL`
- `REDIS_URL`
- `HELIUS_API_KEY`
- `BIRDEYE_API_KEY`
- `DEXSCREENER_BASE_URL`
- `INDEXER_API_TOKEN`
- `MIN_CLOSED_TRADES`
- `MIN_VOLUME_USD`
- `MIN_ACTIVE_DAYS`

Optional but recommended:

- `R2_ENDPOINT`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`
- `TELEGRAM_BOT_TOKEN`
- `DISCORD_WEBHOOK_URL`

## Local Production Check

```bash
npm run db:migrate
npm run production:check
npm run intelligence:validate
npm run build
```

## Deploy Frontend To Vercel

```bash
vercel login
vercel link --yes --project SolEdge
./scripts/push-vercel-env.ps1 -EnvFile .env -DryRun
./scripts/push-vercel-env.ps1 -EnvFile .env -Sensitive
vercel env pull .env.local --yes
vercel build --prod
vercel deploy --prebuilt --prod
```

If an env variable already exists in Vercel, remove or update it in the Vercel dashboard before running `push-vercel-env.ps1` again. The script reads local `.env`, skips empty placeholder values, normalizes `REDIS_URL`, and writes the values to production, preview, and development.

## Deploy Realtime Worker To Railway

Use `railway.json`. The worker start command is:

```bash
npm run worker:realtime
```

## Health Checks

- `/api/readiness` verifies required env configuration.
- `/api/health` checks database, Redis, and Helius connectivity.

## Real-World Use Flow

1. Run `npm run db:migrate`.
2. Deploy frontend and worker.
3. Open the dashboard.
4. Enter a Solana wallet in **Index Wallet**.
5. Enter `INDEXER_API_TOKEN` if configured.
6. Wait for Helius ingestion and FIFO scoring.
7. Use **Weekly >75% Winrate Wallets** to inspect wallets and their latest buy updates.

## Important Limitations

- Wallets only become useful after enough indexed closed positions.
- A wallet below `MIN_CLOSED_TRADES`, `MIN_VOLUME_USD`, or `MIN_ACTIVE_DAYS` is intentionally unqualified.
- The smart feed and token cards still use demo data until realtime token ingestion is implemented.
