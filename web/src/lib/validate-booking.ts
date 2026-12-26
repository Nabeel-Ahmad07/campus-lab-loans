import { isoDay } from "./dates";
import type { NewBooking } from "./types";

export type BookingDraft = { resourceId: number | null; quantity: string; purpose: string; dueDate: string };
export type FieldErrors = Partial<Record<keyof BookingDraft, string>>;

export const MAX_LOAN_DAYS = 30;

/**
 * Checks only what the browser can know. Whether enough units are left is the API's decision (409),
 * because someone else may borrow the last one while the form is open.
 */
export function validateBooking(d: BookingDraft): { errors: FieldErrors; value?: NewBooking } {
  const errors: FieldErrors = {};
  const quantity = Number(d.quantity);
  if (d.resourceId === null) errors.resourceId = "Choose a piece of equipment.";
  if (!Number.isInteger(quantity) || quantity < 1) errors.quantity = "Enter a whole number of 1 or more.";
  if (d.purpose.trim().length < 3) errors.purpose = "Say what you need it for.";
  if (!d.dueDate) errors.dueDate = "Choose a return date.";
  else if (d.dueDate < isoDay()) errors.dueDate = "The return date cannot be in the past.";
  else if (d.dueDate > isoDay(MAX_LOAN_DAYS)) errors.dueDate = `Loans can last ${MAX_LOAN_DAYS} days at most.`;

  if (Object.keys(errors).length || d.resourceId === null) return { errors };
  return { errors, value: { resourceId: d.resourceId, quantity, purpose: d.purpose.trim(), dueDate: d.dueDate } };
}
