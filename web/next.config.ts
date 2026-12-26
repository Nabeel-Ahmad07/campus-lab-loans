import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Set at build time so the middleware and the server functions always share one value.
  // It is only read in server code (src/middleware.ts and src/lib/auth.ts).
  env: { NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? "" },
  poweredByHeader: false,
};

export default nextConfig;
