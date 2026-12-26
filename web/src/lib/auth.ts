import "server-only";
import type { NextAuthOptions } from "next-auth";
import { getToken } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { cookies, headers } from "next/headers";
import type { NextRequest } from "next/server";
import { api } from "./api";
import { requestLogger } from "./logger";
import type { Role } from "./types";

type LoginResponse = { accessToken: string; user: { id: number; username: string; name: string; role: Role } };

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login" },
  // The API token lasts 8 hours, so the session does too.
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [
    CredentialsProvider({
      name: "Lab account",
      credentials: { username: { label: "Username" }, password: { label: "Password", type: "password" } },
      async authorize(credentials, req) {
        const { log, correlationId } = requestLogger(new Headers(req.headers as Record<string, string>));
        const res = await api<LoginResponse>("/auth/login", {
          method: "POST",
          body: { username: credentials?.username, password: credentials?.password },
          log,
          correlationId,
        });
        if (!res.ok) {
          log.warn("sign-in refused");
          return null;
        }
        const { accessToken, user } = res.data;
        log.info({ userId: user.id, role: user.role }, "signed in");
        return { id: String(user.id), name: user.name, username: user.username, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = Number(user.id);
        token.username = user.username;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // What the browser may see: who you are and your role. The API token stays in the encrypted cookie.
    session({ session, token }) {
      session.user = { id: token.userId, name: token.name ?? "", username: token.username, role: token.role };
      return session;
    },
  },
};

/** Reads and verifies the session cookie on the server. Null when signed out. */
export async function getUser() {
  const req = { headers: await headers(), cookies: await cookies() } as unknown as NextRequest;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  return token && { id: token.userId, name: token.name ?? "", role: token.role, accessToken: token.accessToken };
}
