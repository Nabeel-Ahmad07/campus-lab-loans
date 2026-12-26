import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { withLogging } from "@/lib/logger";

const signedOut = () =>
  NextResponse.json({ error: "UNAUTHENTICATED", message: "Your session has ended. Sign in again." }, { status: 401 });

export const GET = withLogging(async (_req, _ctx, extra) => {
  const user = await getUser();
  if (!user) return signedOut();
  const res = await api("/bookings/mine", { ...extra, token: user.accessToken, cache: "no-store" });
  return NextResponse.json(res.data, { status: res.status });
});

export const POST = withLogging(async (req, _ctx, extra) => {
  const user = await getUser();
  if (!user) return signedOut();
  const body = await req.json().catch(() => ({}));
  const res = await api("/bookings", { ...extra, method: "POST", token: user.accessToken, body });
  // The detail page is cached (ISR); its unit count has just changed.
  if (res.ok) revalidateTag(`resource-${body.resourceId}`);
  return NextResponse.json(res.data, { status: res.status });
});
