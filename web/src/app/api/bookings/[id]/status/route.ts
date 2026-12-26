import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { withLogging } from "@/lib/logger";
import type { Booking } from "@/lib/types";

export const PATCH = withLogging(async (req, { params }: { params: Promise<{ id: string }> }, extra) => {
  // Checked here as well as in the middleware, which does not cover /api.
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED", message: "Your session has ended. Sign in again." }, { status: 401 });
  if (user.role !== "staff") {
    extra.log.warn({ userId: user.id, role: user.role }, "status change refused: not staff");
    return NextResponse.json({ error: "FORBIDDEN", message: "Only staff can change a loan." }, { status: 403 });
  }
  const { id } = await params;
  const { status } = await req.json().catch(() => ({ status: undefined }));
  const res = await api<{ data: Booking }>(`/bookings/${encodeURIComponent(id)}/status`, {
    ...extra,
    method: "PATCH",
    token: user.accessToken,
    body: { status },
  });
  if (res.ok) revalidateTag(`resource-${res.data.data.resourceId}`);
  return NextResponse.json(res.data, { status: res.status });
});
