import type { Role } from "@/lib/types";

declare module "next-auth" {
  interface Session {
    user: { id: number; name: string; username: string; role: Role };
  }
  interface User {
    username: string;
    role: Role;
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: number;
    username: string;
    role: Role;
    accessToken: string;
  }
}
