import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoanDesk } from "@/components/loan-desk";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { requestLogger } from "@/lib/logger";
import type { Booking } from "@/lib/types";

export const metadata: Metadata = { title: "Loan desk" };

// SSR: private, live data. Never cached.
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const request = requestLogger(await headers());

  // Second check, on the server, before any staff data is read. The middleware alone is not trusted.
  const user = await getUser();
  if (!user) redirect("/login?callbackUrl=/staff");
  if (user.role !== "staff") {
    request.log.warn({ userId: user.id, role: user.role }, "staff page refused");
    redirect("/no-access");
  }

  const res = await api<{ data: Booking[] }>("/bookings", { ...request, token: user.accessToken, cache: "no-store" });
  if (res.status === 401) redirect("/login?callbackUrl=/staff");

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Loan desk</h1>
      <LoanDesk bookings={res.data.data} />
    </div>
  );
}
