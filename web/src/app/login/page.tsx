import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

// SSG: the page is the same for everyone. The form inside it is a Client Component.
export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 pt-12 sm:pt-16">
      <h1 className="text-4xl font-extrabold">Sign in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
