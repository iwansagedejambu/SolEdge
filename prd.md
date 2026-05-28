# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# Project Name

SolEdge Intelligence

---

# 1. Overview

## Product Summary

SolEdge Intelligence adalah platform web intelligence analytics untuk ekosistem Solana yang membantu pengguna menemukan wallet profitable dengan probabilitas repeatable edge tinggi melalui:

* wallet scoring
* behavioral analysis
* fake smart money detection
* realtime monitoring
* smart alerts

Platform bukan sekadar wallet tracker, tetapi decision intelligence system untuk trader Solana.

---

# 2. Problem Statement

Mayoritas tools crypto saat ini memiliki kelemahan:

* hanya menampilkan PnL
* tidak membedakan insider vs trader asli
* tidak mendeteksi fake profitability
* tidak mengukur consistency
* tidak menghitung replicability retail
* terlalu banyak noise

Akibat:
user sering menjadi exit liquidity ketika melakukan copy trading.

---

# 3. Product Goals

## Primary Goals

* Membantu user menemukan wallet Solana dengan edge yang lebih repeatable
* Mengurangi false-positive smart wallets
* Menyediakan realtime actionable signals
* Menjadi dashboard intelligence untuk Solana traders

---

# 4. Non-Goals

MVP tidak mencakup:

* automated copy trading
* on-chain trading execution
* custodial wallet
* perp trading
* NFT marketplace
* multichain support
* AI chat assistant

---

# 5. Target Users

## Primary Users

* meme coin traders
* smart money trackers
* crypto communities
* alpha hunters
* copy traders

## Secondary Users

* quant researchers
* Solana analysts
* Telegram signal groups

---

# 6. User Personas

## Persona A — Retail Copy Trader

Tujuan:
mencari wallet profitable yang dapat dicopy.

Pain points:

* banyak fake smart money
* sering telat entry
* sulit filter noise

---

## Persona B — Advanced Trader

Tujuan:
menganalisis wallet behavior dan market rotation.

Pain points:

* fragmented tooling
* tidak ada behavioral intelligence

---

# 7. Core Features

# 7.1 Wallet Leaderboard

## Description

Menampilkan ranking smart wallets berdasarkan scoring engine.

## Metrics

* winrate
* pnl 7D
* pnl 30D
* profit factor
* consistency
* drawdown

## Requirements

* sortable
* searchable
* realtime refresh
* pagination

---

# 7.2 Wallet Detail Page

## Description

Halaman detail wallet analytics.

## Display

* wallet address
* realized pnl
* trade history
* token distribution
* hold time
* score history
* wallet behavior type

## Charts

* pnl curve
* winrate trend
* cumulative returns

---

# 7.3 Smart Wallet Feed

## Description

Realtime feed aktivitas smart wallets.

## Feed Items

* buys
* sells
* conviction increase
* whale entries
* multi-wallet convergence

## Requirements

* websocket realtime
* live updates
* low latency

---

# 7.4 Wallet Scoring Engine

## Description

Sistem scoring wallet berbasis multi-factor analytics.

## Metrics

### Winrate

* minimum trade threshold
* rolling calculation

### Profit Factor

* gross profit / gross loss

### Consistency

* stable pnl performance

### Risk Control

* drawdown analysis

### Liquidity Quality

* liquidity depth
* slippage risk

---

# 7.5 Fake Smart Money Detection

## Description

Deteksi wallet abnormal atau insider-like.

## Detection Rules

* ultra-early entries
* suspicious exits
* repeated dev interaction
* impossible execution timing
* coordinated behavior

## Output

* insider risk score
* replicability score

---

# 7.6 Token Intelligence Page

## Description

Analytics halaman token.

## Display

* smart wallet holders
* recent smart entries
* concentration map
* wallet overlap
* whale conviction

---

# 7.7 Alerts System

## Channels

* Telegram
* Discord
* Web push

## Alert Types

* smart wallet buy
* wallet convergence
* whale buy spike
* high-conviction entry

---

# 8. Technical Architecture

# 8.1 Frontend

## Stack

* Next.js
* TypeScript
* TailwindCSS
* shadcn/ui

## Requirements

* responsive
* SSR compatible
* websocket capable

---

# 8.2 Backend

## Stack

* Node.js
* Fastify

## Responsibilities

* websocket server
* metrics calculation
* event processing
* API orchestration

---

# 8.3 Database

## PostgreSQL

### Tables

* wallets
* trades
* alerts
* tokens
* scores

---

# 8.4 Cache Layer

## Redis

## Usage

* live leaderboard
* websocket state
* queue buffering

---

# 8.5 Queue System

## BullMQ

## Responsibilities

* background jobs
* scoring jobs
* alert processing
* indexing

---

# 9. Blockchain Data Infrastructure

# 9.1 Initial Provider

## Helius API

Used for:

* wallet transactions
* token transfers
* parsing

## Birdeye API

Used for:

* token analytics
* liquidity metrics

## DexScreener

Used for:

* token metadata
* price feeds

---

# 10. Functional Requirements

# 10.1 Authentication

## Features

* email login
* OAuth
* JWT session
* protected routes

---

# 10.2 Wallet Search

## User Can

* search wallet address
* search token
* filter by metrics

---

# 10.3 Filtering

## Filters

* minimum pnl
* minimum winrate
* behavior type
* timeframe
* marketcap exposure

---

# 10.4 Real-time Updates

## Requirements

* websocket streaming
* under 5 second delay
* scalable connection handling

---

# 11. Non-Functional Requirements

# 11.1 Performance

* page load under 2 seconds
* websocket stable
* scalable API architecture

---

# 11.2 Scalability

System harus mampu:

* 50k tracked wallets
* millions of trades
* realtime ingestion

---

# 11.3 Security

* rate limiting
* JWT validation
* API abuse protection
* secure env management

---

# 11.4 Reliability

* retry queues
* dead-letter queue
* graceful degradation

---

# 12. Database Schema

# wallets

```sql
id UUID PRIMARY KEY,
address TEXT UNIQUE,
score FLOAT,
winrate FLOAT,
profit_factor FLOAT,
pnl_7d FLOAT,
pnl_30d FLOAT,
behavior_type TEXT,
created_at TIMESTAMP
```

---

# trades

```sql
id UUID PRIMARY KEY,
wallet_id UUID,
token_address TEXT,
side TEXT,
amount FLOAT,
entry_price FLOAT,
exit_price FLOAT,
realized_pnl FLOAT,
hold_seconds INTEGER,
timestamp TIMESTAMP
```

---

# alerts

```sql
id UUID PRIMARY KEY,
wallet_id UUID,
type TEXT,
message TEXT,
created_at TIMESTAMP
```

---

# 13. API Endpoints

# Public API

## GET /wallets

Get leaderboard wallets.

## GET /wallet/:address

Get wallet details.

## GET /token/:address

Get token analytics.

## GET /feed/live

Realtime smart wallet feed.

---

# 14. Realtime System

## Event Pipeline

Solana Stream
↓
Parser
↓
Trade Processor
↓
Metrics Engine
↓
Scoring Engine
↓
Alert Queue
↓
WebSocket Broadcast

---

# 15. UI/UX Requirements

## Design Principles

* dark trading UI
* low visual noise
* realtime responsive
* mobile compatible

## Dashboard Layout

* leaderboard left
* live feed center
* token intelligence right

---

# 16. Admin Features

## Admin Dashboard

* monitor jobs
* monitor queues
* API health
* wallet indexing status

---

# 17. Subscription Model

# Free Tier

* delayed feed
* limited searches
* limited alerts

# Pro Tier

* realtime alerts
* unlimited wallets
* advanced scoring
* Telegram integration

---

# 18. Analytics & Metrics

## Product Metrics

* DAU
* retention
* alerts opened
* wallet searches
* conversion rate

---

# 19. Development Phases

# Phase 1 — MVP

Duration:
2–4 weeks

Features:

* wallet leaderboard
* wallet detail page
* scoring engine
* realtime feed

---

# Phase 2 — Intelligence Layer

Features:

* fake smart money detection
* behavioral analysis
* convergence engine

---

# Phase 3 — Scale

Features:

* predictive analytics
* ML scoring
* advanced clustering

---

# 20. Major Risks

## Risk A — False Smart Wallets

Mitigation:
advanced heuristics

## Risk B — Solana Data Scale

Mitigation:
queue architecture + Redis caching

## Risk C — Latency

Mitigation:
websocket infrastructure

---

# 21. Success Criteria

MVP dianggap berhasil jika:

* realtime wallet feed berjalan stabil
* wallet scoring usable
* alerts under 5s latency
* user retention >25%
* users actively tracking wallets daily

---

# 22. Strategic Differentiator

Competitive advantage utama:

* fake smart money filtering
* behavioral intelligence
* replicability scoring

Bukan sekadar:

* wallet PnL dashboard
* whale tracker biasa

---

# 23. Future Expansion

Potential future roadmap:

* multichain support
* AI-assisted analytics
* auto watchlists
* strategy backtesting
* copy-trading integrations

---
