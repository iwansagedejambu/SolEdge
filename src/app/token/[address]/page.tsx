import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Droplets, Layers, Radar, TrendingUp, Users } from "lucide-react";

import { MetricLine } from "@/components/metric-line";
import { Sparkline } from "@/components/sparkline";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { findToken, pnlCurve, tokenIntel, wallets } from "@/lib/mock-data";

type TokenPageProps = {
  params: Promise<{ address: string }>;
};

const numberFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default async function TokenPage({ params }: TokenPageProps) {
  const { address } = await params;
  const token = findToken(decodeURIComponent(address));

  if (!token) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
          <Link className={buttonVariants({ variant: "ghost", className: "mb-4 gap-2 px-0" })} href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Badge className="border-sky-400/30 bg-sky-400/10 text-sky-200" variant="outline">
                Token intelligence
              </Badge>
              <h1 className="mt-3 text-3xl font-semibold tracking-normal">
                {token.symbol} <span className="text-muted-foreground">{token.name}</span>
              </h1>
              <p className="mt-2 max-w-2xl font-mono text-xs leading-6 text-muted-foreground">{token.address}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:min-w-[420px]">
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Conviction</div>
                <div className="font-mono text-2xl font-semibold">{token.conviction}%</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Liquidity</div>
                <div className="font-mono text-2xl font-semibold">${numberFormatter.format(token.liquidity)}</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">24H</div>
                <div className={token.priceChange24h >= 0 ? "font-mono text-2xl font-semibold text-emerald-300" : "font-mono text-2xl font-semibold text-red-300"}>
                  {token.priceChange24h}%
                </div>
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
                <Radar className="h-5 w-5 text-emerald-300" />
                Smart Holder Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {Object.entries(token.holdersByType).map(([type, count]) => (
                <div key={type} className="rounded-md border border-border p-4">
                  <div className="text-xs capitalize text-muted-foreground">{type}</div>
                  <div className="mt-2 font-mono text-2xl font-semibold">{count}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-sky-300" />
                Conviction Map
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Sparkline data={pnlCurve.map((value, index) => value + token.conviction * index * 110)} height={120} tone="green" />
              <Separator />
              <div className="grid gap-3 md:grid-cols-3">
                <MetricLine label="Smart holders" value={`${token.smartHolders}`} />
                <MetricLine label="Recent entries" value={`${token.recentEntries}`} tone="positive" />
                <MetricLine label="Wallet overlap" value={`${token.overlap}%`} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-300" />
                Relevant Wallets
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {wallets.slice(0, 4).map((wallet) => (
                <Link
                  key={wallet.address}
                  className="flex items-center justify-between rounded-md border border-border p-3 transition-colors hover:bg-muted/50"
                  href={`/wallet/${wallet.address}`}
                >
                  <div>
                    <div className="font-medium">{wallet.alias}</div>
                    <div className="text-xs text-muted-foreground">{wallet.behaviorType}</div>
                  </div>
                  <Badge variant="outline">{wallet.score}</Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-sky-300" />
                Liquidity Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MetricLine label="Market cap" value={`$${numberFormatter.format(token.marketCap)}`} />
              <MetricLine label="Liquidity depth" value={`$${numberFormatter.format(token.liquidity)}`} tone="positive" />
              <MetricLine label="Concentration" value={`${token.concentration}%`} tone="warning" />
              <Progress value={token.concentration} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-amber-300" />
                Related Tokens
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {tokenIntel
                .filter((item) => item.symbol !== token.symbol)
                .map((item) => (
                  <Link
                    key={item.address}
                    className="flex items-center justify-between rounded-md border border-border p-3 transition-colors hover:bg-muted/50"
                    href={`/token/${item.address}`}
                  >
                    <div>
                      <div className="font-medium">{item.symbol}</div>
                      <div className="text-xs text-muted-foreground">{item.name}</div>
                    </div>
                    <span className="font-mono text-sm text-emerald-300">{item.conviction}%</span>
                  </Link>
                ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
