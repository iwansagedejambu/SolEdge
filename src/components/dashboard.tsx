"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  Bot,
  ChevronRight,
  CircleDollarSign,
  Filter,
  Gauge,
  Loader2,
  Radar,
  RefreshCw,
  Search,
  ShieldAlert,
  SignalHigh,
  ServerCog,
  TrendingUp,
  WalletCards,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetricLine } from "@/components/metric-line";
import { Sparkline } from "@/components/sparkline";
import { feedEvents, pnlCurve, scoreHistory, tokenIntel } from "@/lib/mock-data";

type DashboardWallet = {
  address: string;
  alias: string;
  score: number;
  winrate: number;
  pnl30d: number;
  insiderRisk: number;
  replicability: number;
  behaviorType: string;
  source: "database" | "mock";
  qualified: boolean;
  disqualificationReason?: string;
  closedTrades: number;
  volumeUsd: number;
  winrateAll: number;
  lastIndexedAt?: string;
};

type WalletsResponse = {
  data: DashboardWallet[];
  meta: {
    source: string;
    qualificationRules: {
      closedTrades: number;
      volumeUsd: number;
      activeDays: number;
    };
  };
};

type IndexWalletResult = {
  wallet: string;
  fetchedTransactions: number;
  insertedRawTransactions: number;
  parsedTrades: number;
  insertedTrades: number;
  closedPositions: number;
  winrateAll: number;
  qualified: boolean;
  disqualificationReason?: string;
};

type WeeklyWinner = {
  address: string;
  score: number;
  winrate7d: number;
  winrate30d: number;
  winrateAll: number;
  averageRoiPercent: number;
  maxRoiPercent: number;
  closedTrades: number;
  volumeUsd: number;
  reliabilityScore: number;
  qualified: boolean;
  disqualificationReason?: string;
  lastIndexedAt?: string;
};

type BuyUpdate = {
  wallet: string;
  token: string;
  amountToken: number;
  amountUsd: number;
  priceUsd: number;
  txHash: string;
  timestamp: string;
  liquidityUsd: number;
  volume24hUsd: number;
  pairAddress?: string;
};

type WeeklyWinnersResponse = {
  data: {
    wallets: WeeklyWinner[];
    candidates: WeeklyWinner[];
    buys: BuyUpdate[];
  };
  meta: {
    source: string;
    minWinrate: number;
    minRoi: number;
    rule: string;
    emptyReason?: string;
  };
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function qualificationTone(qualified: boolean) {
  return qualified
    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
    : "border-amber-400/40 bg-amber-400/10 text-amber-200";
}

function feedIcon(type: string) {
  if (type === "buy") return <CircleDollarSign className="h-4 w-4" />;
  if (type === "sell") return <TrendingUp className="h-4 w-4" />;
  if (type === "convergence") return <Radar className="h-4 w-4" />;
  if (type === "whale") return <SignalHigh className="h-4 w-4" />;
  return <Zap className="h-4 w-4" />;
}

export function Dashboard() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [wallets, setWallets] = useState<DashboardWallet[]>([]);
  const [meta, setMeta] = useState<WalletsResponse["meta"] | null>(null);
  const [isLoadingWallets, setIsLoadingWallets] = useState(true);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [indexWalletAddress, setIndexWalletAddress] = useState("");
  const [indexerToken, setIndexerToken] = useState("");
  const [isIndexing, setIsIndexing] = useState(false);
  const [indexResult, setIndexResult] = useState<IndexWalletResult | null>(null);
  const [indexError, setIndexError] = useState<string | null>(null);
  const [weeklyWinners, setWeeklyWinners] = useState<WeeklyWinner[]>([]);
  const [highPerformanceCandidates, setHighPerformanceCandidates] = useState<WeeklyWinner[]>([]);
  const [buyUpdates, setBuyUpdates] = useState<BuyUpdate[]>([]);
  const [isLoadingWinners, setIsLoadingWinners] = useState(true);
  const [winnersError, setWinnersError] = useState<string | null>(null);
  const [batchWallets, setBatchWallets] = useState("");
  const [isBatchIndexing, setIsBatchIndexing] = useState(false);
  const [batchResult, setBatchResult] = useState<string | null>(null);

  const loadWallets = useCallback(async () => {
    setIsLoadingWallets(true);
    setWalletError(null);

    try {
      const response = await fetch("/api/wallets", { cache: "no-store" });

      if (!response.ok) {
        throw new Error(`Failed to load wallets: ${response.status}`);
      }

      const payload = (await response.json()) as WalletsResponse;
      setWallets(payload.data);
      setMeta(payload.meta);
    } catch (error) {
      setWalletError(error instanceof Error ? error.message : "Failed to load wallets");
    } finally {
      setIsLoadingWallets(false);
    }
  }, []);

  const loadWeeklyWinners = useCallback(async () => {
    setIsLoadingWinners(true);
    setWinnersError(null);

    try {
      const response = await fetch("/api/wallets/weekly-winners?minWinrate=80&minRoi=80", { cache: "no-store" });

      if (!response.ok) {
        throw new Error(`Failed to load weekly winners: ${response.status}`);
      }

      const payload = (await response.json()) as WeeklyWinnersResponse;
      setWeeklyWinners(payload.data.wallets);
      setHighPerformanceCandidates(payload.data.candidates);
      setBuyUpdates(payload.data.buys);
    } catch (error) {
      setWinnersError(error instanceof Error ? error.message : "Failed to load weekly winners");
    } finally {
      setIsLoadingWinners(false);
    }
  }, []);

  useEffect(() => {
    // Dashboard intentionally hydrates from the database-backed API after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadWallets();
    void loadWeeklyWinners();
  }, [loadWallets, loadWeeklyWinners]);

  async function indexWallet() {
    const wallet = indexWalletAddress.trim();

    if (!wallet) {
      setIndexError("Wallet address is required");
      return;
    }

    setIsIndexing(true);
    setIndexError(null);
    setIndexResult(null);

    try {
      const response = await fetch("/api/ingestion/index-wallet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(indexerToken.trim() ? { "x-indexer-token": indexerToken.trim() } : {}),
        },
        body: JSON.stringify({ wallet, limit: 100 }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? `Indexing failed: ${response.status}`);
      }

      setIndexResult(payload.data);
      await loadWallets();
      await loadWeeklyWinners();
    } catch (error) {
      setIndexError(error instanceof Error ? error.message : "Indexing failed");
    } finally {
      setIsIndexing(false);
    }
  }

  async function indexBatchWallets() {
    const walletsToIndex = batchWallets
      .split(/\r?\n|,/)
      .map((wallet) => wallet.trim())
      .filter(Boolean);

    if (walletsToIndex.length === 0) {
      setBatchResult("Masukkan minimal satu wallet address.");
      return;
    }

    setIsBatchIndexing(true);
    setBatchResult(null);

    try {
      const response = await fetch("/api/ingestion/index-wallets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(indexerToken.trim() ? { "x-indexer-token": indexerToken.trim() } : {}),
        },
        body: JSON.stringify({ wallets: walletsToIndex, limit: 500 }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? `Batch indexing failed: ${response.status}`);
      }

      setBatchResult(`Indexed ${payload.data.indexed}, failed ${payload.data.failed}. Refreshing scores...`);
      await loadWallets();
      await loadWeeklyWinners();
    } catch (error) {
      setBatchResult(error instanceof Error ? error.message : "Batch indexing failed");
    } finally {
      setIsBatchIndexing(false);
    }
  }

  const filteredWallets = useMemo(() => {
    return wallets
      .filter((wallet) => {
        const matchesQuery =
          wallet.alias.toLowerCase().includes(query.toLowerCase()) ||
          wallet.address.toLowerCase().includes(query.toLowerCase()) ||
          wallet.behaviorType.toLowerCase().includes(query.toLowerCase());

        const matchesMode =
          mode === "all" ||
          (mode === "copyable" && wallet.qualified) ||
          (mode === "risk" && !wallet.qualified);

        return matchesQuery && matchesMode;
      })
      .sort((a, b) => b.score - a.score);
  }, [mode, query, wallets]);

  const topWallet = filteredWallets[0] ?? wallets[0];
  const qualifiedCount = wallets.filter((wallet) => wallet.qualified).length;
  const unqualifiedCount = wallets.length - qualifiedCount;
  const sourceLabel = meta?.source ?? "loading";

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200" variant="outline">
                  Solana intelligence
                </Badge>
                <span className="font-mono">stream latency 2.8s</span>
                <span className="font-mono">{sourceLabel}</span>
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-normal text-foreground sm:text-4xl">
                SolEdge Intelligence
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Decision intelligence dashboard untuk menemukan wallet Solana yang profitable, repeatable, dan tidak terlihat seperti fake smart money.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link className={buttonVariants({ variant: "secondary", size: "icon" })} href="/ops" aria-label="Open ops monitor">
                <ServerCog className="h-4 w-4" />
              </Link>
              <Link className={buttonVariants({ variant: "secondary", size: "icon" })} href="/alerts" aria-label="Open alerts">
                <Bell className="h-4 w-4" />
              </Link>
              <Link className={buttonVariants({ className: "gap-2" })} href="/alerts">
                <Bot className="h-4 w-4" />
                Pro Watchlist
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Gauge className="h-4 w-4 text-emerald-300" />
                  Top Wallet Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-3">
                  <span className="font-mono text-3xl font-semibold">{topWallet?.score ?? 0}</span>
                  <Badge variant="outline" className="text-emerald-200">
                    {topWallet?.alias ?? "No indexed wallets"}
                  </Badge>
                </div>
                <Progress value={topWallet?.score ?? 0} className="mt-4 h-2" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <WalletCards className="h-4 w-4 text-sky-300" />
                  Copyable Wallets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-semibold">{qualifiedCount}</div>
                <p className="mt-2 text-sm text-muted-foreground">qualified by database scoring</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <ShieldAlert className="h-4 w-4 text-amber-300" />
                  Insider Risk Flags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-semibold">{unqualifiedCount}</div>
                <p className="mt-2 text-sm text-muted-foreground">unqualified or below threshold</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Activity className="h-4 w-4 text-emerald-300" />
                  API Uptime
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-semibold">99.93%</div>
                <p className="mt-2 text-sm text-muted-foreground">wallet API source: {sourceLabel}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <RefreshCw className="h-4 w-4 text-emerald-300" />
                Index Wallet
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 lg:grid-cols-[1fr_260px_auto]">
              <Input
                value={indexWalletAddress}
                onChange={(event) => setIndexWalletAddress(event.target.value)}
                placeholder="Solana wallet address"
                aria-label="Wallet address to index"
              />
              <Input
                type="password"
                value={indexerToken}
                onChange={(event) => setIndexerToken(event.target.value)}
                placeholder="INDEXER_API_TOKEN if enabled"
                aria-label="Indexer API token"
              />
              <Button className="gap-2" onClick={indexWallet} disabled={isIndexing}>
                {isIndexing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                {isIndexing ? "Indexing" : "Index Wallet"}
              </Button>
              {indexResult ? (
                <div className="rounded-md border border-border bg-background/60 p-3 text-sm lg:col-span-3">
                  <div className="flex flex-wrap gap-3">
                    <span className="font-mono">fetched {indexResult.fetchedTransactions}</span>
                    <span className="font-mono">parsed {indexResult.parsedTrades}</span>
                    <span className="font-mono">closed {indexResult.closedPositions}</span>
                    <span className="font-mono">winrate {indexResult.winrateAll}%</span>
                    <Badge variant="outline" className={qualificationTone(indexResult.qualified)}>
                      {indexResult.qualified ? "Qualified" : "Unqualified"}
                    </Badge>
                  </div>
                  {indexResult.disqualificationReason ? (
                    <p className="mt-2 text-muted-foreground">{indexResult.disqualificationReason}</p>
                  ) : null}
                </div>
              ) : null}
              {indexError ? (
                <div className="rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200 lg:col-span-3">
                  {indexError}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <RefreshCw className="h-4 w-4 text-sky-300" />
                Batch Index Candidate Wallets
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 lg:grid-cols-[1fr_auto]">
              <textarea
                className="min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none ring-ring/50 placeholder:text-muted-foreground focus-visible:ring-3"
                value={batchWallets}
                onChange={(event) => setBatchWallets(event.target.value)}
                placeholder="Paste wallet addresses here, one per line or comma separated"
                aria-label="Batch wallet addresses"
              />
              <Button className="gap-2 self-start" onClick={indexBatchWallets} disabled={isBatchIndexing}>
                {isBatchIndexing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                {isBatchIndexing ? "Indexing Batch" : "Index Batch"}
              </Button>
              {batchResult ? (
                <div className="rounded-md border border-border bg-background/60 p-3 text-sm text-muted-foreground lg:col-span-2">
                  {batchResult}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="gap-3">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-300" />
                  High Performance Wallets
                </CardTitle>
                <Badge variant="outline" className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200">
                  WR/ROI &gt;= 80%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
              <div className="min-w-0 overflow-x-auto rounded-md border border-border">
                <Table className="min-w-[620px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Wallet Address</TableHead>
                      <TableHead className="text-right">Best WR</TableHead>
                      <TableHead className="text-right">Avg ROI</TableHead>
                      <TableHead className="text-right">Closed</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingWinners ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading wallets with WR/ROI 80%+
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : null}
                    {winnersError ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <div className="rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
                            {winnersError}
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : null}
                    {(weeklyWinners.length > 0 ? weeklyWinners : highPerformanceCandidates).map((wallet) => (
                      <TableRow key={wallet.address}>
                        <TableCell>
                          <Link className="break-all font-mono text-sm font-medium hover:text-emerald-200" href={`/wallet/${wallet.address}`}>
                            {wallet.address}
                          </Link>
                          {wallet.disqualificationReason ? (
                            <div className="mt-1 text-xs text-amber-200">{wallet.disqualificationReason}</div>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-right font-mono text-emerald-300">
                          {Math.max(wallet.winrate7d, wallet.winrate30d, wallet.winrateAll)}%
                        </TableCell>
                        <TableCell className="text-right font-mono text-emerald-300">{wallet.averageRoiPercent.toFixed(1)}%</TableCell>
                        <TableCell className="text-right font-mono">{wallet.closedTrades}</TableCell>
                        <TableCell className="text-right font-mono">{wallet.score}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={qualificationTone(wallet.qualified)}>
                            {weeklyWinners.length > 0 ? (wallet.qualified ? "Qualified" : "Unqualified") : "Candidate"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {!isLoadingWinners && !winnersError && weeklyWinners.length === 0 && highPerformanceCandidates.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <div className="py-8 text-center text-sm text-muted-foreground">
                            Belum ada wallet database dengan trade/closed position. Masukkan kandidat wallet di Batch Index dulu.
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </div>

              <div className="min-w-0 rounded-md border border-border p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="font-semibold">Update Pembelian</h2>
                  <Badge variant="secondary">{buyUpdates.length} buys</Badge>
                </div>
                <ScrollArea className="h-[280px] pr-3">
                  <div className="space-y-3">
                    {buyUpdates.map((buy) => (
                      <div key={`${buy.txHash}-${buy.wallet}`} className="rounded-md border border-border bg-background/55 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold">{buy.token}</div>
                            <Link className="break-all font-mono text-xs text-muted-foreground hover:text-emerald-200" href={`/wallet/${buy.wallet}`}>
                              {buy.wallet}
                            </Link>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-sm text-emerald-300">{currency.format(buy.amountUsd)}</div>
                            <div className="font-mono text-xs text-muted-foreground">liq {currency.format(buy.liquidityUsd)}</div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {new Date(buy.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {!isLoadingWinners && buyUpdates.length === 0 ? (
                      <div className="py-8 text-center text-sm text-muted-foreground">
                        Belum ada buy update dari wallet dengan WR/ROI minimal 80%.
                      </div>
                    ) : null}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(520px,1.2fr)_minmax(360px,0.9fr)_minmax(320px,0.75fr)] lg:px-8">
        <Card className="min-w-0">
          <CardHeader className="gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <CardTitle>Wallet Leaderboard</CardTitle>
              <Tabs value={mode} onValueChange={setMode}>
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="copyable">Qualified</TabsTrigger>
                  <TabsTrigger value="risk">Unqualified</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search wallet, behavior, address"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <Button variant="secondary" size="icon" aria-label="Filter wallets">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-md border border-border">
              <Table className="min-w-[620px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Wallet</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Winrate</TableHead>
                    <TableHead className="text-right">Closed</TableHead>
                    <TableHead className="text-right">Volume</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingWallets ? (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading database wallet scores
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {walletError ? (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <div className="rounded-md border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
                          {walletError}
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {filteredWallets.map((wallet) => (
                    <TableRow key={wallet.address}>
                      <TableCell>
                        <Link
                          className="block max-w-[320px] break-all font-mono text-sm font-medium hover:text-emerald-200"
                          href={`/wallet/${wallet.address}`}
                        >
                          {wallet.address}
                        </Link>
                        <div className="mt-1 text-xs text-muted-foreground">{wallet.alias}</div>
                        {wallet.disqualificationReason ? (
                          <div className="mt-1 max-w-[260px] truncate text-xs text-amber-200" title={wallet.disqualificationReason}>
                            {wallet.disqualificationReason}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={qualificationTone(wallet.qualified)}>
                          {wallet.qualified ? "Qualified" : "Unqualified"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">{wallet.score}</TableCell>
                      <TableCell className="text-right font-mono text-emerald-300">{wallet.winrateAll ?? wallet.winrate}%</TableCell>
                      <TableCell className="text-right font-mono">{wallet.closedTrades}</TableCell>
                      <TableCell className="text-right font-mono">{currency.format(wallet.volumeUsd ?? wallet.pnl30d)}</TableCell>
                      <TableCell>
                        <Link
                          className={buttonVariants({ variant: "ghost", size: "icon" })}
                          href={`/wallet/${wallet.address}`}
                          aria-label={`Open ${wallet.alias}`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingWallets && !walletError && filteredWallets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <div className="py-8 text-center text-sm text-muted-foreground">
                          No indexed wallet scores found. Use Index Wallet to ingest one.
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </div>
            <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
              <span>Min closed trades: {meta?.qualificationRules.closedTrades ?? 50}</span>
              <span>Min volume: {currency.format(meta?.qualificationRules.volumeUsd ?? 10000)}</span>
              <span>Min active days: {meta?.qualificationRules.activeDays ?? 14}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Smart Wallet Feed</CardTitle>
              <Badge className="bg-emerald-400/10 text-emerald-200" variant="outline">
                Live
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">PnL curve simulation</span>
                <span className="font-mono text-emerald-300">+69.3K</span>
              </div>
              <div className="mt-3">
                <Sparkline data={pnlCurve} />
              </div>
            </div>
            <ScrollArea className="h-[440px] pr-3">
              <div className="space-y-3">
                {feedEvents.map((event) => (
                  <div key={event.id} className="rounded-md border border-border bg-background/55 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-emerald-200">
                          {feedIcon(event.type)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{event.wallet}</span>
                            <Badge variant="secondary">{event.token}</Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {event.type} signal detected, size {event.amount}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm">{event.score}</div>
                        <div className="font-mono text-xs text-muted-foreground">{event.age}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Token Intelligence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {tokenIntel.map((token) => (
                <Link
                  key={token.symbol}
                  className="block space-y-2 rounded-md border border-border p-3 transition-colors hover:bg-muted/50"
                  href={`/token/${token.address}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{token.symbol}</div>
                      <div className="text-xs text-muted-foreground">{token.name}</div>
                    </div>
                    <Badge variant="outline">{token.smartHolders} holders</Badge>
                  </div>
                  <MetricLine label="Recent entries" value={`${token.recentEntries}`} />
                  <MetricLine label="Wallet overlap" value={`${token.overlap}%`} tone="positive" />
                  <Progress value={token.conviction} className="h-2" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scoring Engine</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Sparkline data={scoreHistory} height={64} tone="blue" />
              <Separator />
              <MetricLine label="Winrate threshold" value="50 trades" />
              <MetricLine label="Profit factor weight" value="22%" />
              <MetricLine label="Consistency weight" value="26%" />
              <MetricLine label="Liquidity quality" value="18%" />
              <MetricLine label="Fake smart money penalty" value="-35 max" tone="warning" />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
