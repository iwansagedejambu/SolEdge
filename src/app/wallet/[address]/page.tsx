import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldAlert, Timer, TrendingUp, Wallet } from "lucide-react";

import { MetricLine } from "@/components/metric-line";
import { Sparkline } from "@/components/sparkline";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { findWallet, pnlCurve, scoreHistory, trades, winrateTrend } from "@/lib/mock-data";

type WalletPageProps = {
  params: Promise<{ address: string }>;
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function shortAddress(address: string) {
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

export default async function WalletPage({ params }: WalletPageProps) {
  const { address } = await params;
  const wallet = findWallet(decodeURIComponent(address));

  if (!wallet) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
          <Link className={buttonVariants({ variant: "ghost", className: "mb-4 gap-2 px-0" })} href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to leaderboard
          </Link>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200" variant="outline">
                  {wallet.behaviorType}
                </Badge>
                <span className="font-mono text-sm text-muted-foreground">{shortAddress(wallet.address)}</span>
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-normal">{wallet.alias}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Wallet analytics berbasis realized PnL, consistency, liquidity quality, dan fake smart money heuristics.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:min-w-[420px]">
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Score</div>
                <div className="font-mono text-2xl font-semibold">{wallet.score}</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Winrate</div>
                <div className="font-mono text-2xl font-semibold text-emerald-300">{wallet.winrate}%</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">PnL 30D</div>
                <div className="font-mono text-2xl font-semibold">{currency.format(wallet.pnl30d)}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-300" />
                Performance Curves
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-md border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">PnL curve</span>
                  <span className="font-mono text-sm text-emerald-300">{currency.format(wallet.pnl30d)}</span>
                </div>
                <Sparkline data={pnlCurve} height={92} />
              </div>
              <div className="rounded-md border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Winrate trend</span>
                  <span className="font-mono text-sm text-emerald-300">{wallet.winrate}%</span>
                </div>
                <Sparkline data={winrateTrend} height={92} tone="blue" />
              </div>
              <div className="rounded-md border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Score history</span>
                  <span className="font-mono text-sm">{wallet.score}</span>
                </div>
                <Sparkline data={scoreHistory} height={92} tone="amber" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Trade History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border">
                <Table className="min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Token</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Realized PnL</TableHead>
                      <TableHead className="text-right">Hold</TableHead>
                      <TableHead className="text-right">Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trades.map((trade) => (
                      <TableRow key={`${trade.token}-${trade.time}`}>
                        <TableCell className="font-medium">{trade.token}</TableCell>
                        <TableCell>
                          <Badge variant={trade.side === "BUY" ? "secondary" : "outline"}>{trade.side}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">{trade.amount}</TableCell>
                        <TableCell className={trade.pnl >= 0 ? "text-right font-mono text-emerald-300" : "text-right font-mono text-red-300"}>
                          {trade.pnl === 0 ? "open" : currency.format(trade.pnl)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">{trade.hold}</TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">{trade.time}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-sky-300" />
                Wallet Behavior
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MetricLine label="Profit factor" value={`${wallet.profitFactor}x`} tone="positive" />
              <MetricLine label="Consistency" value={`${wallet.consistency}%`} />
              <MetricLine label="Max drawdown" value={`${wallet.drawdown}%`} tone="warning" />
              <MetricLine label="Trade sample" value={`${wallet.trades}`} />
              <MetricLine label="Avg hold time" value={wallet.holdTime} />
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Replicability</span>
                  <span className="font-mono text-emerald-300">{wallet.replicability}%</span>
                </div>
                <Progress value={wallet.replicability} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-300" />
                Fake Smart Money Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border border-border p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Insider risk score</span>
                  <span className="font-mono text-amber-300">{wallet.insiderRisk}</span>
                </div>
                <Progress value={wallet.insiderRisk} className="mt-3 h-2" />
              </div>
              <MetricLine label="Ultra-early entries" value={wallet.insiderRisk > 50 ? "elevated" : "normal"} tone={wallet.insiderRisk > 50 ? "warning" : "positive"} />
              <MetricLine label="Suspicious exits" value={wallet.insiderRisk > 70 ? "detected" : "none"} tone={wallet.insiderRisk > 70 ? "warning" : "positive"} />
              <MetricLine label="Dev interaction" value={wallet.insiderRisk > 60 ? "possible" : "clean"} tone={wallet.insiderRisk > 60 ? "warning" : "positive"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-emerald-300" />
                Alert Routing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full">Create Smart Alert</Button>
              <Button variant="secondary" className="w-full">
                Add to Watchlist
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
