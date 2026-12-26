import "server-only";
import type { Logger } from "pino";

/** The booking API could not be reached at all (as opposed to answering with an error). */
export class ApiDownError extends Error {
  constructor() {
    super("The booking service is not responding. Wait a minute and try again.");
  }
}

type Options = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string;
  log?: Logger;
  correlationId?: string;
  timeoutMs?: number;
};

/** The only place that talks to the API. Runs on the server, so the base URL never reaches the browser. */
export async function api<T>(path: string, { body, token, log, correlationId, timeoutMs = 10_000, ...init }: Options = {}) {
  const base = process.env.API_BASE_URL?.replace(/\/+$/, "");
  const started = Date.now();
  const method = init.method ?? "GET";
  try {
    if (!base) throw new Error("API_BASE_URL is not set");
    const res = await fetch(`${base}/api/v1${path}`, {
      ...init,
      headers: {
        ...(body !== undefined && { "content-type": "application/json" }),
        ...(token && { authorization: `Bearer ${token}` }),
        ...(correlationId && { "x-correlation-id": correlationId }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = (await res.json()) as T;
    log?.info({ api: `${method} ${path.split("?")[0]}`, status: res.status, ms: Date.now() - started }, "api call");
    if (res.status >= 500) throw new Error(`API answered ${res.status}`);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    log?.error({ api: `${method} ${path.split("?")[0]}`, reason: (err as Error).message }, "api unreachable");
    throw new ApiDownError();
  }
}
