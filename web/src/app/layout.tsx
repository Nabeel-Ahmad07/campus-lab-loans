import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import { Providers } from "@/components/providers";
import { ServiceStatus } from "@/components/service-status";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Lab Loans", template: "%s | Lab Loans" },
  description: "Borrow lab equipment on campus: see what is on the shelf, ask for it, and follow your loan.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-board p-3 font-semibold focus:not-sr-only focus:absolute">
          Skip to content
        </a>
        <Providers>
          <Nav />
          <main id="main" className="grow">
            {children}
          </main>
          <footer className="mt-20 bg-ink text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-6 sm:px-6">
              <p>
                <strong className="font-semibold">Nabeel Ahmad</strong>, FA23-BCS-140
              </p>
              <p className="text-white/75">CSC337 Advanced Web Technologies, Lab Final</p>
              <ServiceStatus />
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
