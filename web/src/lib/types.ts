export type Role = "student" | "staff" | "admin";

export type Resource = {
  id: number;
  name: string;
  category: string;
  kind: string;
  description: string;
  location: string;
  quantity: number;
  available: number;
};

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Booking = {
  id: number;
  resourceId: number;
  resourceName: string;
  resourceKind: string;
  quantity: number;
  purpose: string;
  status: BookingStatus;
  dueDate: string | null;
  createdAt: string;
  returnedAt: string | null;
  student: { id: number; username: string; name: string };
  /** Only on the client: added by the optimistic update, not confirmed by the API yet. */
  sending?: boolean;
};

export type NewBooking = { resourceId: number; quantity: number; purpose: string; dueDate: string };

export type ApiError = { error: string; message: string; fields?: Record<string, string> };

export const CATEGORIES = ["Measurement", "Prototyping", "Computing", "Media", "Networking"] as const;

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Waiting for approval",
  confirmed: "On loan",
  completed: "Returned",
  cancelled: "Declined",
};
