"use client";

import { useQuery } from "@tanstack/react-query";

/** Reads /api/health, which answers 200 when the booking API is reachable and 503 when it is not. */
export function ServiceStatus() {
  const { data } = useQuery({
    queryKey: ["health"],
    queryFn: () => fetch("/api/health").then((r) => r.ok, () => false),
    refetchInterval: 60_000,
    staleTime: 55_000,
  });
  const [dot, text] =
    data === undefined ? ["bg-line", "Checking the booking service"] : data ? ["bg-[#4fd18b]", "Booking service is up"] : ["bg-[#ff8a75]", "Booking service is down"];
  return (
    <a href="/api/health" className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
      <span className={`size-2.5 rounded-full ${dot}`} />
      {text}
    </a>
  );
}
