import type { Metadata } from "next";
import { EmptySpot } from "@/components/empty-spot";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <EmptySpot kind="box" title="There is nothing at this address" text="The page may have moved, or the link has a typo." />;
}
