CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address TEXT NOT NULL UNIQUE,
  score DOUBLE PRECISION,
  reliability_score DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS raw_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signature TEXT NOT NULL UNIQUE,
  wallet TEXT NOT NULL,
  block_time TIMESTAMPTZ,
  provider TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS raw_transactions_wallet_idx ON raw_transactions (wallet);
CREATE INDEX IF NOT EXISTS raw_transactions_block_time_idx ON raw_transactions (block_time);

CREATE TABLE IF NOT EXISTS wallet_trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet TEXT NOT NULL,
  token TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
  amount_token NUMERIC NOT NULL,
  amount_usd NUMERIC NOT NULL,
  price_usd NUMERIC NOT NULL,
  tx_hash TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'closed', 'ignored')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS wallet_trades_wallet_token_time_idx ON wallet_trades (wallet, token, timestamp);
CREATE INDEX IF NOT EXISTS wallet_trades_tx_hash_idx ON wallet_trades (tx_hash);
CREATE UNIQUE INDEX IF NOT EXISTS wallet_trades_dedupe_idx ON wallet_trades (wallet, token, side, tx_hash);

CREATE TABLE IF NOT EXISTS closed_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet TEXT NOT NULL,
  token TEXT NOT NULL,
  entry_usd NUMERIC NOT NULL,
  exit_usd NUMERIC NOT NULL,
  realized_pnl_usd NUMERIC NOT NULL,
  roi_percent NUMERIC NOT NULL,
  holding_minutes INTEGER NOT NULL,
  opened_at TIMESTAMPTZ NOT NULL,
  closed_at TIMESTAMPTZ NOT NULL,
  win BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS closed_positions_wallet_time_idx ON closed_positions (wallet, closed_at);
CREATE INDEX IF NOT EXISTS closed_positions_wallet_token_idx ON closed_positions (wallet, token);

CREATE TABLE IF NOT EXISTS wallet_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet TEXT NOT NULL UNIQUE,
  winrate_7d DOUBLE PRECISION NOT NULL,
  winrate_30d DOUBLE PRECISION NOT NULL,
  winrate_all DOUBLE PRECISION NOT NULL,
  closed_trades INTEGER NOT NULL,
  volume_usd NUMERIC NOT NULL,
  active_days INTEGER NOT NULL DEFAULT 0,
  consistency_score DOUBLE PRECISION NOT NULL,
  reliability_score DOUBLE PRECISION NOT NULL,
  score DOUBLE PRECISION NOT NULL,
  qualified BOOLEAN NOT NULL,
  disqualification_reason TEXT,
  last_indexed_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS wallet_scores_score_idx ON wallet_scores (qualified, score DESC);
