import { NextResponse } from "next/server";

import { runHealthChecks } from "@/server/health";

export async function GET() {
  const checks = await runHealthChecks();
  const healthy = checks.every((check) => check.status === "ok");

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checkedAt: new Date().toISOString(),
      checks,
    },
    { status: healthy ? 200 : 503 },
  );
}
