import Link from "next/link";
import { ArrowLeft, Database, RadioTower, ServerCog, ShieldCheck } from "lucide-react";

import { MetricLine } from "@/components/metric-line";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { opsMetrics, pipelineStages } from "@/lib/mock-data";

function statusClass(status: string) {
  if (status === "degraded") return "border-red-400/40 bg-red-400/10 text-red-200";
  if (status === "watch") return "border-amber-400/40 bg-amber-400/10 text-amber-200";
  return "border-emerald-400/40 bg-emerald-400/10 text-emerald-200";
}

export default function OpsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
          <Link className={buttonVariants({ variant: "ghost", className: "mb-4 gap-2 px-0" })} href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <Badge className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200" variant="outline">
            Production readiness
          </Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">Ops Monitor</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Monitoring surface untuk ingestion lag, websocket disconnects, API latency, queue failures, dan provider fallback.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {opsMetrics.map((metric) => (
              <Card key={metric.label}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
                    {metric.label}
                    <Badge variant="outline" className={statusClass(metric.status)}>
                      {metric.status}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-2xl font-semibold">{metric.value}</div>
                  <p className="mt-2 font-mono text-xs text-muted-foreground">target {metric.target}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RadioTower className="h-5 w-5 text-emerald-300" />
                Event Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pipelineStages.map((stage, index) => (
                <div key={stage.name} className="rounded-md border border-border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-secondary font-mono text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{stage.name}</div>
                        <div className="font-mono text-xs text-muted-foreground">lag {stage.lag}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className={statusClass(stage.status)}>
                      {stage.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ServerCog className="h-5 w-5 text-sky-300" />
                Deployment Stack
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <MetricLine label="Frontend" value="Vercel" />
              <MetricLine label="Backend" value="Railway/Fly" />
              <MetricLine label="PostgreSQL" value="Neon" />
              <MetricLine label="Redis" value="Upstash" />
              <MetricLine label="Storage" value="Cloudflare R2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-emerald-300" />
                Queue Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MetricLine label="Ingestion queue" value="1,248 jobs" />
              <MetricLine label="Scoring queue" value="392 jobs" />
              <MetricLine label="Alert queue" value="41 jobs" tone="positive" />
              <Separator />
              <Progress value={82} className="h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-300" />
                Reliability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <MetricLine label="Retry queues" value="enabled" tone="positive" />
              <MetricLine label="Dead-letter queue" value="enabled" tone="positive" />
              <MetricLine label="Provider fallback" value="Helius -> Birdeye -> DexScreener" />
              <MetricLine label="Graceful degradation" value="active" tone="positive" />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
