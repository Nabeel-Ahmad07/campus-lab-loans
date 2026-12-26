"use client";

import Link from "next/link";
import { useState } from "react";
import { useBookings, useCreateBooking, useResources } from "@/hooks/use-bookings";
import type { BookingStatus } from "@/lib/types";
import { BookingForm } from "./booking-form";
import { BookingRow } from "./booking-row";

const FILTERS: { label: string; has: (s: BookingStatus) => boolean }[] = [
  { label: "All", has: () => true },
  { label: "Active", has: (s) => s === "pending" || s === "confirmed" },
  { label: "Finished", has: (s) => s === "completed" || s === "cancelled" },
];

export function Dashboard({ initialItem }: { initialItem: number | null }) {
  const bookings = useBookings();
  const resources = useResources();
  const create = useCreateBooking();
  const [filter, setFilter] = useState(FILTERS[0]);

  const list = bookings.data ?? [];
  const shown = list.filter((b) => filter.has(b.status));

  return (
    <div className="mt-8 grid items-start gap-12 lg:grid-cols-[5fr_7fr]">
      <BookingForm
        resources={resources.data}
        loadError={resources.error?.message}
        initialItem={initialItem}
        pending={create.isPending}
        error={create.error}
        created={create.data?.data}
        onEdit={create.reset}
        onSubmit={(value, done) => {
          setFilter(FILTERS[0]);
          create.mutate(value, { onSuccess: done });
        }}
      />

      <section aria-labelledby="loans-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="loans-title" className="text-2xl font-extrabold">Loans</h2>
          <div role="group" aria-label="Show" className="flex rounded-md bg-paper p-1">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
                className={`min-h-9 rounded px-3 text-sm font-semibold transition-colors ${f === filter ? "bg-ink text-white" : "hover:bg-white"}`}
              >
                {f.label} <span className="tabular-nums opacity-75">{list.filter((b) => f.has(b.status)).length}</span>
              </button>
            ))}
          </div>
        </div>

        {bookings.isPending && (
          <div role="status" className="mt-5 grid animate-pulse gap-3">
            <span className="sr-only">Loading your loans</span>
            {[0, 1, 2].map((i) => <div key={i} className="h-32 rounded-xl bg-paper" />)}
          </div>
        )}

        {bookings.isError && (
          <div role="alert" className="mt-5 rounded-xl bg-stop-wash p-5">
            <p className="font-semibold text-stop">{bookings.data ? "This list may be out of date." : "Your loans could not be loaded."}</p>
            <p className="mt-1">{bookings.error.message}</p>
            {bookings.error.status === 401 ? (
              <Link href="/login?callbackUrl=/dashboard" className="btn btn-ink btn-small mt-4">Sign in again</Link>
            ) : (
              <button type="button" onClick={() => bookings.refetch()} disabled={bookings.isFetching} className="btn btn-ink btn-small mt-4">Try again</button>
            )}
          </div>
        )}

        {bookings.data && shown.length === 0 && (
          <div className="mt-5 rounded-xl border-2 border-dashed border-line px-6 py-12 text-center">
            <p className="text-lg font-semibold">{list.length === 0 ? "You have not borrowed anything yet" : "Nothing here"}</p>
            <p className="mt-1 text-soft">{list.length === 0 ? "Fill in the form to ask for your first loan." : "Choose All to see your other loans."}</p>
          </div>
        )}

        {shown.length > 0 && (
          <ul aria-label="Your loans" className="mt-5 grid gap-3">
            {shown.map((b) => <BookingRow key={b.id} booking={b} />)}
          </ul>
        )}
      </section>
    </div>
  );
}
