import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const CORRELATION_HEADER = "x-correlation-id";
const within = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

export async function middleware(req: NextRequest) {
  // 1. Correlation id: keep the caller's, or create one. Only safe characters may reach the logs.
  const given = req.headers.get(CORRELATION_HEADER);
  const correlationId = given && /^[\w.:-]{1,100}$/.test(given) ? given : crypto.randomUUID();
  const withId = (res: NextResponse) => {
    res.headers.set(CORRELATION_HEADER, correlationId);
    return res;
  };

  // 2. Page protection. The pages and route handlers check the role again themselves.
  const { pathname } = req.nextUrl;
  const go = (to: string) => withId(NextResponse.redirect(new URL(to, req.url)));
  if (within(pathname, "/dashboard") || within(pathname, "/staff")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) return go(`/login?callbackUrl=${encodeURIComponent(pathname + req.nextUrl.search)}`);
    if (within(pathname, "/staff") && token.role !== "staff") return go("/no-access");
    if (within(pathname, "/dashboard") && token.role === "staff") return go("/staff");
  }

  const headers = new Headers(req.headers);
  headers.set(CORRELATION_HEADER, correlationId);
  return withId(NextResponse.next({ request: { headers } }));
}

export const config = { matcher: ["/((?!_next/static|_next/image|icon.svg).*)"] };
