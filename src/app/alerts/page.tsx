"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Bell, CheckCircle2, Plus, RadioTower, Send, Smartphone } from "lucide-react";

import { MetricLine } from "@/components/metric-line";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { alertRules, userPreferences } from "@/lib/mock-data";

export default function AlertsPage() {
  const [name, setName] = useState("Copyable whale entry");
  const [trigger, setTrigger] = useState("score > 80 and insider_risk < 35");
  const [created, setCreated] = useState<string | null>(null);

  async function createAlert() {
    const response = await fetch("/api/alerts/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, trigger, channel: "Telegram" }),
    });
    const result = await response.json();
    setCreated(result.data?.id ?? null);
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
              <Badge className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200" variant="outline">
                Realtime alert engine
              </Badge>
              <h1 className="mt-3 text-3xl font-semibold tracking-normal">Alerts & Watchlists</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Kelola signal high-conviction, convergence, whale entry, dan unusual wallet activity untuk kanal Pro.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:min-w-[420px]">
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Plan</div>
                <div className="font-mono text-2xl font-semibold">{userPreferences.plan}</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Delay cap</div>
                <div className="font-mono text-2xl font-semibold">&lt;{userPreferences.maxRealtimeDelaySeconds}s</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs text-muted-foreground">Watchlists</div>
                <div className="font-mono text-2xl font-semibold">∞</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-emerald-300" />
              Active Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alertRules.map((rule) => (
              <div key={rule.id} className="rounded-md border border-border p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{rule.name}</h2>
                      <Badge variant={rule.status === "active" ? "secondary" : "outline"}>{rule.status}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">{rule.trigger}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    {rule.channel === "Telegram" ? <Send className="h-4 w-4" /> : null}
                    {rule.channel === "Discord" ? <RadioTower className="h-4 w-4" /> : null}
                    {rule.channel === "Web Push" ? <Smartphone className="h-4 w-4" /> : null}
                    <span>{rule.channel}</span>
                  </div>
                </div>
                <Separator className="my-3" />
                <MetricLine label="Delivery latency" value={rule.latency} tone="positive" />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-sky-300" />
                Create Alert
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input value={name} onChange={(event) => setName(event.target.value)} aria-label="Alert name" />
              <Input value={trigger} onChange={(event) => setTrigger(event.target.value)} aria-label="Alert trigger" />
              <Button className="w-full gap-2" onClick={createAlert}>
                <Bell className="h-4 w-4" />
                Create Telegram Alert
              </Button>
              {created ? (
                <div className="flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-mono">{created}</span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <MetricLine label="Min winrate" value={`${userPreferences.defaultFilters.minWinrate}%`} />
              <MetricLine label="Min replicability" value={`${userPreferences.defaultFilters.minReplicability}%`} />
              <MetricLine label="Max insider risk" value={`${userPreferences.defaultFilters.maxInsiderRisk}`} tone="warning" />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
