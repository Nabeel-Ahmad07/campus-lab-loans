"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatDay } from "@/lib/dates";
import { http, type HttpError } from "@/lib/http";
import type { Booking, BookingStatus } from "@/lib/types";
import { isOverdue, StatusBadge } from "./booking-row";
import { ToolArt } from "./tool-art";

const TABS: { status: BookingStatus; label: string; empty: string }[] = [
  { status: "pending", label: "To approve", empty: "No requests are waiting. New ones appear here when a student asks for equipment." },
  { status: "confirmed", label: "On loan", empty: "Nothing is out on loan." },
  { status: "completed", label: "Returned", empty: "Nothing has been returned yet." },
  { status: "cancelled", label: "Declined", empty: "No requests have been declined." },
];

export function LoanDesk({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [tab, setTab] = useState(TABS[0]);
  const [declining, setDeclining] = useState<number | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const refresh = () => startRefresh(() => router.refresh());

  const change = useMutation<unknown, HttpError, { id: number; status: BookingStatus }>({
    mutationFn: ({ id, status }) => http(`/api/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSettled: () => {
      setDeclining(null);
      refresh();
    },
  });

  const rows = bookings.filter((b) => b.status === tab.status);
  const busyId = change.isPending || refreshing ? change.variables?.id : undefined;
  const act = (id: number, status: BookingStatus) => change.mutate({ id, status });

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-0.5 overflow-hidden rounded-xl border-2 border-ink bg-ink sm:grid-cols-4" role="group" aria-label="Show loans by status">
        {TABS.map((t) => (
          <button
            key={t.status}
            type="button"
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
            className={`flex items-baseline justify-between gap-2 px-4 py-3 text-left font-semibold transition-colors ${t === tab ? "bg-board" : "bg-white hover:bg-paper"}`}
          >
            {t.label}
            <span className="text-2xl font-extrabold tabular-nums">{bookings.filter((b) => b.status === t.status).length}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex min-h-11 items-center justify-between gap-4">
        <p role="alert" className="font-medium text-stop">{change.error?.message}</p>
        <button type="button" onClick={refresh} disabled={refreshing} className="btn btn-small shrink-0 hover:bg-paper">{refreshing ? "Refreshing" : "Refresh"}</button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-line px-6 py-14 text-center text-lg text-soft">{tab.empty}</p>
      ) : (
        <ul className="divide-y-2 divide-line border-y-2 border-line">
          {rows.map((b) => (
            <li key={b.id} className={`grid items-center gap-x-6 gap-y-3 py-4 transition-opacity md:grid-cols-[3fr_3fr_2fr_auto] ${busyId === b.id ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-md bg-paper"><ToolArt kind={b.resourceKind} className="size-9" /></span>
                <div>
                  <p className="font-bold leading-tight">{b.resourceName} <span className="font-medium text-soft">x {b.quantity}</span></p>
                  <p className="text-sm text-soft">Loan {b.id}, asked on {formatDay(b.createdAt)}</p>
                </div>
              </div>
              <div className="min-w-0">
                <p className="font-semibold">{b.student.name} <span className="font-normal text-soft">({b.student.username})</span></p>
                <p className="break-words text-sm text-soft">{b.purpose || "No purpose given"}</p>
              </div>
              <p suppressHydrationWarning className={`text-sm ${isOverdue(b) ? "font-semibold text-stop" : ""}`}>
                {b.returnedAt ? `Returned ${formatDay(b.returnedAt)}` : b.dueDate ? `${isOverdue(b) ? "Overdue since" : "Due"} ${formatDay(b.dueDate)}` : "No return date"}
              </p>
              <div className="flex gap-2 md:justify-end">
                {b.status === "pending" && declining !== b.id && (
                  <>
                    <button type="button" className="btn btn-ink btn-small min-h-11" disabled={busyId !== undefined} onClick={() => act(b.id, "confirmed")}>Approve</button>
                    <button type="button" className="btn btn-line btn-small min-h-11" disabled={busyId !== undefined} onClick={() => setDeclining(b.id)}>Decline</button>
                  </>
                )}
                {b.status === "pending" && declining === b.id && (
                  <>
                    <button type="button" autoFocus className="btn btn-small min-h-11 bg-stop text-white" disabled={busyId !== undefined} onClick={() => act(b.id, "cancelled")}>Decline for good</button>
                    <button type="button" className="btn btn-small min-h-11 hover:bg-paper" onClick={() => setDeclining(null)}>Keep</button>
                  </>
                )}
                {b.status === "confirmed" && (
                  <button type="button" className="btn btn-ink btn-small min-h-11" disabled={busyId !== undefined} onClick={() => act(b.id, "completed")}>Mark returned</button>
                )}
                {(b.status === "completed" || b.status === "cancelled") && <StatusBadge status={b.status} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
