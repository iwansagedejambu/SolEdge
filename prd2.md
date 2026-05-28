# PRD.md — SolEdge Intelligence

Version: 1.0
Status: Production Candidate
Author: Internal Product Team
Last Updated: May 2026

---

# 1. Executive Summary

## Product Name

SolEdge Intelligence

## Product Category

Realtime Solana Smart Money Intelligence Platform

## Vision

Menjadi platform intelligence layer untuk trader Solana dengan menyediakan:

* realtime smart wallet tracking
* behavioral analytics
* fake smart money detection
* actionable trading signals
* wallet intelligence scoring

## Mission

Membantu trader membedakan:

* repeatable smart money
  vs
* manipulated / insider / temporary profitable wallets.

---

# 2. Problem Statement

Ekosistem Solana terutama meme coin memiliki masalah utama:

* terlalu banyak noise
* wallet profit tinggi belum tentu replicable
* banyak insider wallet
* banyak coordinated trading
* retail terlambat masuk
* tools existing hanya menampilkan raw data

Mayoritas platform:

* hanya wallet explorer
* hanya whale tracker
* tidak melakukan intelligence filtering

Akibat:
user sering menjadi liquidity exit.

---

# 3. Product Objectives

# Primary Objectives

## O1 — Realtime Intelligence

Menyediakan realtime wallet activity dengan latency rendah.

## O2 — Wallet Quality Scoring

Menghasilkan ranking wallet berbasis repeatable performance.

## O3 — Smart Signal Generation

Menghasilkan actionable alerts untuk trader.

## O4 — Reduce False Smart Money

Mengurangi fake profitable wallets melalui heuristics.

---

# 4. Product Scope

# Included

* wallet leaderboard
* wallet analytics
* smart money feed
* token intelligence
* scoring engine
* realtime alerts
* Telegram integration
* wallet behavior classification

# Excluded (MVP)

* automated copy trading
* trade execution
* perp trading
* custodial wallet
* NFT trading
* multichain support
* social trading
* AI chatbot

---

# 5. User Personas

# Persona A — Retail Solana Trader

## Goals

* menemukan smart wallets
* copy momentum
* mendapatkan early signals

## Pain Points

* fake wallets
* delayed entries
* rug pulls
* signal noise

---

# Persona B — Advanced Meme Trader

## Goals

* track narrative rotation
* identify conviction wallets
* detect wallet convergence

## Pain Points

* fragmented tools
* poor realtime systems
* no behavior analytics

---

# Persona C — Trading Community Owner

## Goals

* provide alpha to members
* generate alerts
* monitor whale activity

## Pain Points

* manual tracking
* low signal quality
* delayed updates

---

# 6. Success Metrics

# Product KPIs

| Metric           | Target  |
| ---------------- | ------- |
| DAU              | >5,000  |
| Retention D30    | >30%    |
| Avg Session Time | >12 min |
| Alert Open Rate  | >40%    |
| Realtime Delay   | <5 sec  |
| API Uptime       | >99.5%  |

---

# 7. Core Product Features

# 7.1 Wallet Leaderboard

## Description

Rank wallet berdasarkan scoring engine.

## Features

* search
* filters
* sorting
* pagination
* realtime updates

## Metrics Displayed

* winrate
* pnl 7D
* pnl 30D
* profit factor
* drawdown
* replicability score

---

# 7.2 Wallet Detail Analytics

## Description

Halaman analitik detail wallet.

## Components

* PnL curve
* trade history
* token distribution
* rolling winrate
* average hold duration
* behavior classification
* score timeline

---

# 7.3 Smart Money Feed

## Description

Realtime feed aktivitas wallet.

## Feed Events

* new buys
* large exits
* conviction increases
* wallet convergence
* whale rotations

---

# 7.4 Token Intelligence

## Description

Analytics token berbasis smart money activity.

## Components

* smart holder distribution
* wallet overlap
* recent entries
* conviction map
* liquidity analytics

---

# 7.5 Realtime Alert Engine

## Channels

* Telegram
* Discord
* Web Push

## Alert Types

* smart wallet buy
* convergence signal
* whale entry
* unusual wallet activity

---

# 7.6 Wallet Intelligence Engine

## Responsibilities

* calculate scores
* detect insider-like activity
* classify wallet behavior
* estimate replicability

---

# 8. Scoring System

# 8.1 Wallet Score Formula

Components:

* Winrate
* Profit Factor
* Consistency
* Liquidity Quality
* Drawdown
* Replicability

---

# 8.2 Winrate

Formula:

WR = Winning Trades / Total Trades

Requirements:

* minimum trade count threshold
* rolling 7D and 30D calculations

---

# 8.3 Profit Factor

Formula:

PF = Gross Profit / Gross Loss

---

# 8.4 Replicability Score

Measures:

* execution feasibility
* liquidity depth
* entry timing realism
* latency sensitivity

---

# 9. Behavioral Classification

# Supported Types

* sniper
* momentum trader
* whale
* swing trader
* copy trader
* insider-like

---

# Classification Inputs

* average hold time
* slippage behavior
* entry timing
* liquidity interaction
* position sizing

---

# 10. Fake Smart Money Detection

# Detection Rules

## Insider Risk

* ultra-early LP interaction
* coordinated exits
* repeated dev wallet interaction

## Wash Trading Risk

* repetitive trade patterns
* circular wallet activity

## Unrealistic Replication

* impossible retail timing
* low liquidity dependency

---

# 11. Technical Architecture

# 11.1 Frontend

## Stack

* Next.js
* TypeScript
* TailwindCSS
* shadcn/ui

## Requirements

* responsive
* SSR capable
* websocket compatible

---

# 11.2 Backend

## Stack

* Node.js
* Fastify

## Responsibilities

* API layer
* websocket broadcasting
* scoring orchestration
* ingestion processing

---

# 11.3 Database

## PostgreSQL

Primary storage:

* wallets
* trades
* tokens
* scores
* alerts

---

# 11.4 Cache Layer

## Redis

Responsibilities:

* live leaderboard
* websocket state
* hot queries
* queue buffering

---

# 11.5 Queue System

## BullMQ

Queues:

* ingestion
* scoring
* alerts
* retries
* cleanup

---

# 11.6 Blockchain Infrastructure

# Initial Providers

## Helius

Used for:

* parsed transactions
* webhooks
* wallet indexing

## Birdeye

Used for:

* token metadata
* liquidity
* marketcap
* price feeds

## DexScreener

Used for:

* pair discovery
* token trends

---

# 12. Event Pipeline

Solana Stream
↓
Transaction Parser
↓
Normalizer
↓
Redis Queue
↓
PostgreSQL Storage
↓
Scoring Engine
↓
Signal Engine
↓
Realtime Broadcast
↓
Frontend Clients

---

# 13. Database Design

# wallets

Fields:

* id
* address
* score
* winrate
* pnl_7d
* pnl_30d
* profit_factor
* replicability_score
* behavior_type
* insider_risk
* created_at

---

# trades

Fields:

* id
* wallet_id
* token
* side
* amount
* entry_price
* exit_price
* realized_pnl
* liquidity
* hold_seconds
* timestamp

---

# alerts

Fields:

* id
* wallet_id
* type
* payload
* delivered
* created_at

---

# 14. API Design

# Public Endpoints

GET /wallets
GET /wallet/:address
GET /wallet/:address/trades
GET /tokens/:address
GET /feed/live

---

# Protected Endpoints

POST /alerts/create
POST /watchlists
GET /user/preferences

---

# 15. Realtime Infrastructure

# Requirements

* websocket-based
* under 5 second delay
* reconnect handling
* horizontal scaling support

---

# 16. Authentication

# Supported

* email/password
* Google OAuth
* JWT sessions

# Security

* rate limiting
* CSRF protection
* secure cookies

---

# 17. Production Infrastructure

# Deployment Stack

| Component  | Provider       |
| ---------- | -------------- |
| Frontend   | Vercel         |
| Backend    | Railway/Fly.io |
| PostgreSQL | Neon           |
| Redis      | Upstash        |
| Storage    | Cloudflare R2  |

---

# 18. Monitoring & Reliability

# Monitoring Stack

* Sentry
* Better Stack
* Grafana

---

# Metrics Monitored

* ingestion lag
* websocket disconnects
* API latency
* queue failures
* provider failures

---

# Reliability Features

* retry queues
* dead-letter queues
* provider fallback
* graceful degradation

---

# 19. Performance Requirements

| Requirement         | Target |
| ------------------- | ------ |
| Initial Load        | <2 sec |
| API Response        | <300ms |
| Feed Latency        | <5 sec |
| Websocket Reconnect | <2 sec |

---

# 20. Scalability Targets

System harus mampu:

* 100k tracked wallets
* millions of trades/day
* thousands websocket connections

---

# 21. Security Requirements

# Required

* environment isolation
* secrets management
* API abuse prevention
* DDoS protection
* auth throttling

---

# 22. Monetization

# Free Tier

* delayed feed
* limited searches
* limited alerts

# Pro Tier

* realtime alerts
* unlimited watchlists
* advanced analytics
* Telegram integration

# API Tier

* developer access
* trading bot integrations

---

# 23. Product Roadmap

# Phase 1 — MVP

* leaderboard
* realtime feed
* wallet detail page
* scoring engine

# Phase 2 — Intelligence

* insider detection
* behavior classification
* convergence engine

# Phase 3 — Scale

* predictive analytics
* ML scoring
* clustering engine

---

# 24. Major Risks

# Risk A — False Positives

Mitigation:
behavioral heuristics + replicability filters

# Risk B — Solana Scale

Mitigation:
queue architecture + Redis caching

# Risk C — Latency

Mitigation:
websocket infrastructure + provider redundancy

---

# 25. Strategic Differentiator

Competitive advantage utama bukan:

* UI
* charts
* whale feed

Tetapi:

* intelligence quality
* wallet filtering
* actionable signals
* replicability scoring

---

# 26. Definition of Production Ready

Platform dianggap production-ready jika:

* realtime ingestion stabil
* websocket stable under load
* alerts reliable
* wallet scoring accurate
* API uptime >99.5%
* monitoring & recovery active
* false positives reduced significantly

---

# 27. Final Strategic Principle

Raw blockchain data memiliki value rendah.

High-value layer adalah:

* filtering
* scoring
* interpretation
* actionable intelligence

SolEdge Intelligence harus fokus menjadi:
“decision engine for Solana traders”
bukan sekadar blockchain explorer.

---
