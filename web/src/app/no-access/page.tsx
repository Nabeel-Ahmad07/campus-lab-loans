import type { Metadata } from "next";
import Link from "next/link";
import { EmptySpot } from "@/components/empty-spot";

export const metadata: Metadata = { title: "Staff only" };

export default function NoAccessPage() {
  return (
    <EmptySpot
      kind="tester"
      title="The loan desk is for staff"
      text="You are signed in with an account that cannot open it. Sign out and use a staff account, or go back to your loans."
      action={<Link href="/dashboard" className="btn btn-ink">See my loans</Link>}
    />
  );
}
