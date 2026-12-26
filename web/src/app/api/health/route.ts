import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { withLogging } from "@/lib/logger";

export const dynamic = "force-dynamic";

export const GET = withLogging(async (_req, _ctx, { log, correlationId }) => {
  const up = await api("/health", { log, correlationId, cache: "no-store", timeoutMs: 5000 }).then((r) => r.ok, () => false);
  return NextResponse.json(
    {
      status: up ? "healthy" : "unhealthy",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? "up" : "down" },
    },
    { status: up ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
});
