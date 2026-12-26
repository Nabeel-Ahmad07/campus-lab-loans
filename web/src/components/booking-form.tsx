"use client";

import { useRef, useState, type FormEvent } from "react";
import { isoDay } from "@/lib/dates";
import type { HttpError } from "@/lib/http";
import type { Booking, NewBooking, Resource } from "@/lib/types";
import { MAX_LOAN_DAYS, validateBooking, type BookingDraft, type FieldErrors } from "@/lib/validate-booking";
import { ToolArt } from "./tool-art";
import { availabilityText, UnitRack } from "./unit-rack";

type Props = {
  resources?: Resource[];
  loadError?: string;
  initialItem?: number | null;
  pending?: boolean;
  /** What the API answered, for example the 409 message. */
  error?: HttpError | null;
  created?: Booking;
  onSubmit: (value: NewBooking, done: () => void) => void;
  onEdit?: () => void;
};

const empty = (resourceId: number | null): BookingDraft => ({ resourceId, quantity: "1", purpose: "", dueDate: "" });

export function BookingForm({ resources, loadError, initialItem = null, pending, error, created, onSubmit, onEdit }: Props) {
  const [draft, setDraft] = useState(() => empty(initialItem));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [find, setFind] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const chosen = resources?.find((r) => r.id === draft.resourceId);
  const asking = Math.max(0, Math.min(Number.parseInt(draft.quantity, 10) || 0, 99));
  const listed = resources?.filter((r) => r.name.toLowerCase().includes(find.trim().toLowerCase()));
  const problems: FieldErrors = { ...error?.fields, ...errors };

  function change(patch: Partial<BookingDraft>) {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
    if (error || created) onEdit?.(); // the last answer no longer matches what is in the form
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const { errors: found, value } = validateBooking(draft);
    setErrors(found);
    if (value) return onSubmit(value, () => setDraft(empty(null)));
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid] input')?.focus());
  }

  const describe = (key: keyof BookingDraft) => ({
    "aria-invalid": problems[key] ? true : undefined,
    "aria-describedby": problems[key] ? `${key}-error` : undefined,
  });
  const problem = (key: keyof BookingDraft) =>
    problems[key] && <p id={`${key}-error`} className="error-text">{problems[key]}</p>;

  return (
    <form ref={form} onSubmit={submit} noValidate aria-labelledby="form-title" className="rounded-xl border-2 border-ink bg-white lg:sticky lg:top-24">
      <h2 id="form-title" className="rounded-t-[10px] border-b-2 border-ink bg-board px-5 py-3 text-xl font-extrabold">Borrow equipment</h2>
      <div className="grid gap-5 p-5">
        <fieldset data-invalid={problems.resourceId ? "" : undefined} aria-describedby={problems.resourceId ? "resourceId-error" : undefined}>
          <legend className="mb-1.5 font-semibold">Equipment</legend>
          {!resources ? (
            <p role={loadError ? "alert" : "status"} className={`rounded-md px-3 py-6 text-center ${loadError ? "bg-stop-wash text-stop" : "animate-pulse bg-paper text-soft"}`}>
              {loadError ?? "Loading equipment"}
            </p>
          ) : (
            <>
              <input type="search" aria-label="Filter equipment" placeholder="Filter by name" value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className="field rounded-b-none py-2" />
              <div className={`grid h-56 auto-rows-min grid-cols-3 gap-1.5 overflow-y-auto rounded-b-md border-2 border-t-0 p-1.5 ${problems.resourceId ? "border-stop" : "border-line"}`}>
                {listed?.map((r) => (
                  <label
                    key={r.id}
                    className="group relative flex flex-col items-center rounded-md border-2 border-transparent bg-paper px-1 pb-2 pt-1.5 text-center transition-colors hover:border-soft has-checked:border-ink has-checked:bg-board has-focus-visible:outline-3 has-focus-visible:outline-ink"
                  >
                    <input type="radio" name="resource" className="sr-only" checked={draft.resourceId === r.id} onChange={() => change({ resourceId: r.id })} />
                    <ToolArt kind={r.kind} silhouette={r.available === 0} className={`size-11 ${r.available === 0 ? "text-soft/40 group-has-checked:text-board-deep" : ""}`} />
                    <span className="mt-1 text-[0.8125rem] font-semibold leading-tight">{r.name}</span>
                  </label>
                ))}
                {listed?.length === 0 && <p className="col-span-3 py-8 text-center text-soft">No equipment with that name</p>}
              </div>
            </>
          )}
          {problem("resourceId")}
        </fieldset>

        {chosen && (
          <div className="rounded-md bg-paper p-3" data-testid="chosen">
            <p className="font-semibold">{chosen.name}: {availabilityText(chosen).toLowerCase()}</p>
            <UnitRack total={chosen.quantity} available={chosen.available} asking={asking} className="mt-2" />
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="quantity" className="mb-1.5 block font-semibold">Units</label>
            <div className="flex">
              <button type="button" aria-label="One fewer" disabled={asking <= 1} onClick={() => change({ quantity: String(asking - 1) })} className="w-11 shrink-0 rounded-l-md border-2 border-r-0 border-line text-xl font-bold hover:bg-paper disabled:opacity-40">&minus;</button>
              <input id="quantity" inputMode="numeric" maxLength={2} value={draft.quantity} onChange={(e) => change({ quantity: e.target.value })} {...describe("quantity")} className="field min-w-0 rounded-none text-center font-semibold tabular-nums" />
              <button type="button" aria-label="One more" disabled={asking >= 99} onClick={() => change({ quantity: String(asking + 1) })} className="w-11 shrink-0 rounded-r-md border-2 border-l-0 border-line text-xl font-bold hover:bg-paper disabled:opacity-40">+</button>
            </div>
            {problem("quantity")}
          </div>
          <div>
            <label htmlFor="dueDate" className="mb-1.5 block font-semibold">Return by</label>
            <input id="dueDate" type="date" min={isoDay()} max={isoDay(MAX_LOAN_DAYS)} suppressHydrationWarning value={draft.dueDate} onChange={(e) => change({ dueDate: e.target.value })} {...describe("dueDate")} className="field" />
            {problem("dueDate")}
          </div>
        </div>

        <div>
          <label htmlFor="purpose" className="mb-1.5 block font-semibold">What is it for?</label>
          <input id="purpose" maxLength={200} placeholder="Embedded systems project" value={draft.purpose} onChange={(e) => change({ purpose: e.target.value })} {...describe("purpose")} className="field" />
          {problem("purpose")}
        </div>

        {error && (
          <div role="alert" className="nudge rounded-md border-l-8 border-stop bg-stop-wash px-4 py-3">
            <p className="font-bold text-stop">{error.status === 409 ? "Your request was not accepted" : "Your request was not sent"}</p>
            <p className="mt-0.5">{error.message}</p>
          </div>
        )}
        {created && <p role="status" className="settle rounded-md bg-go-wash px-4 py-3 font-medium text-go">Request sent. Staff will approve it soon.</p>}

        <button className="btn btn-ink" disabled={pending}>{pending ? "Sending request" : "Send request"}</button>
      </div>
    </form>
  );
}
