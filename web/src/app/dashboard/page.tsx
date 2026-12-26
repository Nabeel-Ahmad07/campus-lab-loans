import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "My loans" };

// The server renders the frame for this user; the list and form are a Client Component (TanStack Query).
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ item?: string | string[] }> }) {
  const user = await getUser();
  const { item } = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">My loans</h1>
      <p className="mt-2 text-lg text-soft">Signed in as {user?.name}</p>
      <Dashboard initialItem={Number(item) || null} />
    </div>
  );
}
