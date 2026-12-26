"use client";

import { useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// A Client Component on purpose: reading the session here, in the browser, keeps the shared layout
// free of cookies, so the static and ISR pages stay static.
export function Nav() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const role = session?.user.role;

  const links = [
    { href: "/resources", label: "Equipment" },
    ...(role === "staff" ? [{ href: "/staff", label: "Loan desk" }] : [{ href: "/dashboard", label: "My loans" }]),
  ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-white">
      <nav aria-label="Main" className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-1 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2.5 py-2 text-lg font-extrabold [font-stretch:118%]">
          <span className="grid size-8 place-items-center rounded-md bg-board">
            <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
              <path fill="currentColor" d="M20.500 5.500a7 7 0 0 0-6.600 9.300l-8 8a2.300 2.300 0 0 0 3.300 3.300l8-8a7 7 0 0 0 9-8.700l-4.400 4.400-3.900-1-1-3.900 4.400-4.400a7 7 0 0 0-.8 0Z" />
            </svg>
          </span>
          <span className="max-[480px]:sr-only">Lab Loans</span>
        </Link>
        {links.map(({ href, label }) => {
          const here = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={here ? "page" : undefined}
              className={`flex min-h-11 items-center border-b-4 px-2.5 pt-1 font-semibold transition-colors sm:px-3 ${here ? "border-board" : "border-transparent hover:border-line"}`}
            >
              {label}
            </Link>
          );
        })}
        <div className="ml-1 flex min-w-20 items-center justify-end gap-3 sm:ml-3">
          {status === "authenticated" && (
            <>
              <span className="hidden text-sm text-soft md:inline">
                {session.user.username} ({role})
              </span>
              <button
                type="button"
                className="btn btn-line btn-small"
                onClick={() => {
                  queryClient.clear();
                  void signOut({ callbackUrl: "/" });
                }}
              >
                Sign out
              </button>
            </>
          )}
          {status === "unauthenticated" && (
            <Link href="/login" className="btn btn-ink btn-small">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
