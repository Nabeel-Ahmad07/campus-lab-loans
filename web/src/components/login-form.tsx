"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

// The exam's published test accounts.
const TEST_USERS = [
  { username: "student1", role: "student" },
  { username: "staff1", role: "staff" },
];

export function LoginForm() {
  const wanted = useSearchParams().get("callbackUrl") ?? "";
  // Only paths on this site, so a crafted link cannot send people elsewhere after signing in.
  const target = /^\/(?![/\\])/.test(wanted) ? wanted : "/dashboard";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) return setError("Enter your username and password.");
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { username: username.trim(), password, redirect: false }).catch(() => undefined);
    if (res?.ok) {
      // A full page load, not router.push: the router may have cached the "go to /login" redirect it
      // got while signed out. The middleware sends staff on to the loan desk.
      window.location.assign(target);
      return;
    }
    setBusy(false);
    setError(res?.error === "CredentialsSignin" ? "Wrong username or password." : (res?.error ?? "Could not sign in. Try again."));
  }

  return (
    <>
      {wanted && <p className="mt-3 text-soft">Sign in to open that page.</p>}
      <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
        <div>
          <label htmlFor="username" className="mb-1.5 block font-semibold">Username</label>
          <input id="username" className="field" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block font-semibold">Password</label>
          <input id="password" type="password" className="field" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="rounded-md bg-stop-wash px-4 py-3 font-medium text-stop">{error}</p>}
        <button className="btn btn-ink" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>
      <div className="mt-10 border-t-2 border-line pt-5">
        <p className="text-soft">Test accounts fill the form for you:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TEST_USERS.map((u) => (
            <button
              key={u.username}
              type="button"
              className="min-h-11 rounded-md bg-paper px-4 font-semibold transition-colors hover:bg-board"
              onClick={() => {
                setUsername(u.username);
                setPassword("pass1234");
                setError("");
              }}
            >
              {u.username} ({u.role})
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
