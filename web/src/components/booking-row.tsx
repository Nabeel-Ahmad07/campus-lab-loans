import { formatDay, isoDay } from "@/lib/dates";
import { STATUS_LABEL, type Booking, type BookingStatus } from "@/lib/types";
import { ToolArt } from "./tool-art";

const BADGE: Record<BookingStatus, string> = {
  pending: "bg-wait-wash text-ink",
  confirmed: "bg-ink text-white",
  completed: "bg-go-wash text-go",
  cancelled: "bg-stop-wash text-stop",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded px-2 py-1 text-sm font-semibold ${BADGE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export const isOverdue = (b: Booking) => b.status === "confirmed" && b.dueDate !== null && b.dueDate < isoDay();

const STEPS: BookingStatus[] = ["pending", "confirmed", "completed"];

export function BookingRow({ booking: b }: { booking: Booking }) {
  const reached = STEPS.indexOf(b.status);
  return (
    <li
      className={`relative overflow-hidden rounded-xl border-2 bg-white p-4 ${b.sending ? "settle border-dashed border-ink" : "border-line"}`}
      aria-busy={b.sending || undefined}
    >
      <div className="flex gap-4">
        <span className={`grid size-16 shrink-0 place-items-center rounded-lg ${b.status === "confirmed" ? "bg-board" : "bg-paper"}`}>
          <ToolArt kind={b.resourceKind} silhouette={b.status === "cancelled"} className={`size-12 ${b.status === "cancelled" ? "text-line" : ""}`} />
        </span>
        <div className="min-w-0 grow">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <h3 className="text-lg font-bold leading-snug">
              {b.resourceName} <span className="font-medium text-soft">x {b.quantity}</span>
            </h3>
            {b.sending ? <span className="text-sm font-semibold text-soft">Sending request</span> : <StatusBadge status={b.status} />}
          </div>
          <p className="break-words text-soft">{b.purpose || "No purpose given"}</p>
          <p className={`mt-1 text-sm ${isOverdue(b) ? "font-semibold text-stop" : "text-soft"}`}>
            {b.returnedAt
              ? `Returned on ${formatDay(b.returnedAt)}`
              : b.status !== "cancelled" && b.dueDate
                ? `${isOverdue(b) ? "Overdue, was due" : "Return by"} ${formatDay(b.dueDate)}`
                : `Asked on ${formatDay(b.createdAt)}`}
          </p>
        </div>
      </div>
      {b.status !== "cancelled" && (
        <div aria-hidden="true" className="mt-4 grid grid-cols-3 gap-1">
          {STEPS.map((s, i) => (
            <span key={s} className={`h-1.5 rounded-full transition-colors duration-500 ${i <= reached && !b.sending ? (b.status === "completed" ? "bg-go" : "bg-ink") : "bg-line"}`} />
          ))}
        </div>
      )}
      {b.sending && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5">
          <span className="block h-full w-1/4 -translate-x-full animate-[sweep_1s_linear_infinite] bg-board" />
        </span>
      )}
    </li>
  );
}
