import { getDb } from "@/server/db";
import type { ClosedPosition, NormalizedTrade, RawTransactionSnapshot, WalletScore } from "@/server/intelligence/types";

export async function upsertWallet(address: string) {
  await getDb().query(
    `
      INSERT INTO wallets (address, created_at, updated_at)
      VALUES ($1, now(), now())
      ON CONFLICT (address)
      DO UPDATE SET updated_at = now()
    `,
    [address],
  );
}

export async function saveRawTransactions(snapshots: RawTransactionSnapshot[]) {
  if (snapshots.length === 0) {
    return 0;
  }

  const db = getDb();
  let inserted = 0;

  for (const snapshot of snapshots) {
    const result = await db.query(
      `
        INSERT INTO raw_transactions (signature, wallet, block_time, provider, payload)
        VALUES ($1, $2, to_timestamp($3), $4, $5::jsonb)
        ON CONFLICT (signature) DO NOTHING
      `,
      [
        snapshot.signature,
        snapshot.wallet,
        snapshot.blockTime ?? null,
        snapshot.provider,
        JSON.stringify(snapshot.payload),
      ],
    );
    inserted += result.rowCount ?? 0;
  }

  return inserted;
}

export async function saveNormalizedTrades(trades: NormalizedTrade[]) {
  if (trades.length === 0) {
    return 0;
  }

  const db = getDb();
  let inserted = 0;

  for (const trade of trades) {
    const result = await db.query(
      `
        INSERT INTO wallet_trades (
          wallet, token, side, amount_token, amount_usd, price_usd, tx_hash, timestamp, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT DO NOTHING
      `,
      [
        trade.wallet,
        trade.token,
        trade.side,
        trade.amountToken,
        trade.amountUsd,
        trade.priceUsd,
        trade.txHash,
        trade.timestamp,
        trade.status,
      ],
    );
    inserted += result.rowCount ?? 0;
  }

  return inserted;
}

export async function getWalletTrades(wallet: string): Promise<NormalizedTrade[]> {
  const result = await getDb().query(
    `
      SELECT wallet, token, side, amount_token, amount_usd, price_usd, tx_hash, timestamp, status
      FROM wallet_trades
      WHERE wallet = $1 AND status != 'ignored'
      ORDER BY timestamp ASC
    `,
    [wallet],
  );

  return result.rows.map((row) => ({
    wallet: row.wallet,
    token: row.token,
    side: row.side,
    amountToken: Number(row.amount_token),
    amountUsd: Number(row.amount_usd),
    priceUsd: Number(row.price_usd),
    txHash: row.tx_hash,
    timestamp: new Date(row.timestamp),
    status: row.status,
  }));
}

export async function getWalletScore(wallet: string) {
  const result = await getDb().query(
    `
      SELECT *
      FROM wallet_scores
      WHERE wallet = $1
      LIMIT 1
    `,
    [wallet],
  );

  return result.rows[0] ?? null;
}

export async function getClosedPositions(wallet: string) {
  const result = await getDb().query(
    `
      SELECT *
      FROM closed_positions
      WHERE wallet = $1
      ORDER BY closed_at DESC
    `,
    [wallet],
  );

  return result.rows;
}

export async function getHighPerformanceWallets(minWinrate = 80, minRoi = 80, limit = 50) {
  const result = await getDb().query(
    `
      WITH roi_stats AS (
        SELECT
          wallet,
          AVG(roi_percent)::float AS avg_roi_percent,
          MAX(roi_percent)::float AS max_roi_percent
        FROM closed_positions
        GROUP BY wallet
      )
      SELECT
        ws.wallet,
        ws.score,
        ws.winrate_7d,
        ws.winrate_30d,
        ws.winrate_all,
        ws.closed_trades,
        ws.volume_usd,
        ws.reliability_score,
        ws.qualified,
        ws.disqualification_reason,
        ws.last_indexed_at,
        COALESCE(rs.avg_roi_percent, 0) AS avg_roi_percent,
        COALESCE(rs.max_roi_percent, 0) AS max_roi_percent
      FROM wallet_scores ws
      LEFT JOIN roi_stats rs ON rs.wallet = ws.wallet
      WHERE GREATEST(ws.winrate_7d, ws.winrate_30d, ws.winrate_all) >= $1
        AND COALESCE(rs.avg_roi_percent, 0) >= $2
      ORDER BY GREATEST(ws.winrate_7d, ws.winrate_30d, ws.winrate_all) DESC, rs.avg_roi_percent DESC, ws.closed_trades DESC
      LIMIT $3
    `,
    [minWinrate, minRoi, limit],
  );

  return result.rows;
}

export async function getRecentBuyTradesForWallets(wallets: string[], limit = 30) {
  if (wallets.length === 0) {
    return [];
  }

  const result = await getDb().query(
    `
      SELECT wallet, token, amount_token, amount_usd, price_usd, tx_hash, timestamp
      FROM wallet_trades
      WHERE side = 'buy' AND wallet = ANY($1)
      ORDER BY timestamp DESC
      LIMIT $2
    `,
    [wallets, limit],
  );

  return result.rows;
}

export async function getHighPerformanceCandidates(limit = 20) {
  const result = await getDb().query(
    `
      WITH roi_stats AS (
        SELECT
          wallet,
          AVG(roi_percent)::float AS avg_roi_percent,
          MAX(roi_percent)::float AS max_roi_percent
        FROM closed_positions
        GROUP BY wallet
      )
      SELECT
        ws.wallet,
        ws.score,
        ws.winrate_7d,
        ws.winrate_30d,
        ws.winrate_all,
        ws.closed_trades,
        ws.volume_usd,
        ws.reliability_score,
        ws.qualified,
        ws.disqualification_reason,
        ws.last_indexed_at,
        COALESCE(rs.avg_roi_percent, 0) AS avg_roi_percent,
        COALESCE(rs.max_roi_percent, 0) AS max_roi_percent
      FROM wallet_scores ws
      LEFT JOIN roi_stats rs ON rs.wallet = ws.wallet
      ORDER BY GREATEST(ws.winrate_7d, ws.winrate_30d, ws.winrate_all) DESC, rs.avg_roi_percent DESC, ws.last_indexed_at DESC
      LIMIT $1
    `,
    [limit],
  );

  return result.rows;
}

export async function replaceClosedPositions(wallet: string, positions: ClosedPosition[]) {
  const db = getDb();
  const client = await db.connect();

  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM closed_positions WHERE wallet = $1", [wallet]);

    for (const position of positions) {
      await client.query(
        `
          INSERT INTO closed_positions (
            wallet, token, entry_usd, exit_usd, realized_pnl_usd, roi_percent,
            holding_minutes, opened_at, closed_at, win
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `,
        [
          position.wallet,
          position.token,
          position.entryUsd,
          position.exitUsd,
          position.realizedPnlUsd,
          position.roiPercent,
          position.holdingMinutes,
          position.openedAt,
          position.closedAt,
          position.win,
        ],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function upsertWalletScore(score: WalletScore) {
  await getDb().query(
    `
      INSERT INTO wallet_scores (
        wallet, winrate_7d, winrate_30d, winrate_all, closed_trades,
        volume_usd, active_days, consistency_score, reliability_score, score,
        qualified, disqualification_reason, last_indexed_at, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now(), now())
      ON CONFLICT (wallet)
      DO UPDATE SET
        winrate_7d = EXCLUDED.winrate_7d,
        winrate_30d = EXCLUDED.winrate_30d,
        winrate_all = EXCLUDED.winrate_all,
        closed_trades = EXCLUDED.closed_trades,
        volume_usd = EXCLUDED.volume_usd,
        active_days = EXCLUDED.active_days,
        consistency_score = EXCLUDED.consistency_score,
        reliability_score = EXCLUDED.reliability_score,
        score = EXCLUDED.score,
        qualified = EXCLUDED.qualified,
        disqualification_reason = EXCLUDED.disqualification_reason,
        last_indexed_at = EXCLUDED.last_indexed_at,
        updated_at = now()
    `,
    [
      score.wallet,
      score.winrate7d,
      score.winrate30d,
      score.winrateAll,
      score.closedTrades,
      score.volumeUsd,
      score.activeDays,
      score.consistencyScore,
      score.reliabilityScore,
      score.score,
      score.qualified,
      score.disqualificationReason ?? null,
      score.lastIndexedAt,
    ],
  );

  await getDb().query(
    `
      UPDATE wallets
      SET score = $2, reliability_score = $3, updated_at = now()
      WHERE address = $1
    `,
    [score.wallet, score.score, score.reliabilityScore],
  );
}
