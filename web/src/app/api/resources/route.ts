import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { withLogging } from "@/lib/logger";

export const GET = withLogging(async (req, _ctx, extra) => {
  const res = await api(`/resources?${req.nextUrl.searchParams}`, { ...extra, cache: "no-store" });
  return NextResponse.json(res.data, { status: res.status });
});
