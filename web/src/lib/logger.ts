import "server-only";
import pino, { type Logger } from "pino";
import { NextResponse, type NextRequest } from "next/server";
import { ApiDownError } from "./api";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "campus-loans-web" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ["password", "accessToken", "authorization"],
});

export const CORRELATION_HEADER = "x-correlation-id";

/** A logger whose every line carries the correlation id that the middleware put on the request. */
export function requestLogger(headers: Headers) {
  const correlationId = headers.get(CORRELATION_HEADER) ?? crypto.randomUUID();
  return { correlationId, log: logger.child({ correlationId }) };
}

type Extra = { log: Logger; correlationId: string };

/** Wraps a Route Handler: logs start and end, and turns an unreachable API into a readable 503. */
export function withLogging<C>(handler: (req: NextRequest, ctx: C, extra: Extra) => Promise<NextResponse>) {
  return async (req: NextRequest, ctx: C) => {
    const extra = requestLogger(req.headers);
    const { log } = extra;
    const request = { method: req.method, path: req.nextUrl.pathname };
    const started = Date.now();
    log.info(request, "request started");
    let res: NextResponse;
    try {
      res = await handler(req, ctx, extra);
    } catch (err) {
      if (err instanceof ApiDownError) {
        res = NextResponse.json({ error: "API_DOWN", message: err.message }, { status: 503 });
      } else {
        log.error({ ...request, err }, "request failed");
        res = NextResponse.json({ error: "SERVER_ERROR", message: "Something went wrong on the server." }, { status: 500 });
      }
    }
    log.info({ ...request, status: res.status, ms: Date.now() - started }, "request completed");
    return res;
  };
}
