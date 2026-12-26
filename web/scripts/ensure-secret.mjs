// NextAuth needs a signing secret. If NEXTAUTH_SECRET is not set, create a random one in
// .env.local (ignored by git) so nobody has to copy a secret around or commit one.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const file = ".env.local";
const saved = existsSync(file) ? readFileSync(file, "utf8") : "";
if (!process.env.NEXTAUTH_SECRET && !/^NEXTAUTH_SECRET=./m.test(saved)) {
  appendFileSync(file, `${saved && !saved.endsWith("\n") ? "\n" : ""}NEXTAUTH_SECRET=${randomBytes(32).toString("hex")}\n`);
  console.log("Created NEXTAUTH_SECRET in .env.local");
}
