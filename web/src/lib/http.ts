import type { ApiError } from "./types";

/** An error answer from one of our route handlers, with the API's own message. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** fetch for the browser: returns JSON, throws HttpError for anything that is not 2xx. */
export async function http<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { "content-type": "application/json" } });
  } catch {
    throw new HttpError(0, "You seem to be offline. Check your connection and try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = body as ApiError | null;
    throw new HttpError(res.status, err?.message ?? "Something went wrong. Try again.", err?.fields);
  }
  return body as T;
}
