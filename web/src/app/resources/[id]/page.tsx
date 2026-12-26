import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ToolArt } from "@/components/tool-art";
import { availabilityText, UnitRack } from "@/components/unit-rack";
import { api } from "@/lib/api";
import { logger } from "@/lib/logger";
import type { Resource } from "@/lib/types";

// ISR: served from cache and rebuilt at most once a minute. A new or returned loan also clears it
// at once through revalidateTag (see src/app/api/bookings).
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

/** Pages to build ahead of time. If the API is not up during the build, they are made on first visit instead. */
export async function generateStaticParams() {
  try {
    const { data } = await api<{ data: Resource[] }>("/resources?limit=50");
    return data.data.map((r) => ({ id: String(r.id) }));
  } catch {
    return [];
  }
}

/** cache(): the metadata and the page share one API call. */
const getResource = cache(async (id: string) => {
  // Rebuilt in the background, so there is no visitor request to take a correlation id from.
  const log = logger.child({ correlationId: `isr-${crypto.randomUUID()}` });
  const res = await api<{ data: Resource }>(`/resources/${encodeURIComponent(id)}`, {
    log,
    next: { revalidate, tags: [`resource-${id}`] },
  });
  return res.status === 404 ? null : res.data.data;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getResource((await params).id);
  return r ? { title: r.name, description: r.description } : { title: "Equipment not found" };
}

export default async function ResourcePage({ params }: Props) {
  const r = await getResource((await params).id);
  if (!r) notFound();
  const none = r.available === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <Link href="/resources" className="inline-flex min-h-11 items-center font-semibold underline decoration-board decoration-3 underline-offset-4 hover:decoration-ink">
        All equipment
      </Link>
      <article className="mt-4 grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="pegboard grid aspect-[5/4] place-items-center rounded-xl border-2 border-ink md:sticky md:top-24 md:self-start">
          <ToolArt kind={r.kind} silhouette={none} className={`size-3/5 ${none ? "text-board-deep" : "drop-shadow-[0_10px_5px_rgb(18_32_58/0.28)]"}`} />
        </div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">{r.name}</h1>
          <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-soft">{r.description}</p>

          <div className="mt-8 border-y-2 border-ink py-5">
            <p className={`text-xl font-bold ${none ? "text-stop" : "text-go"}`}>{availabilityText(r)}</p>
            <UnitRack total={r.quantity} available={r.available} className="mt-3" />
          </div>

          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
            <dt className="text-soft">Collect from</dt><dd className="font-semibold">{r.location}</dd>
            <dt className="text-soft">Category</dt><dd className="font-semibold">{r.category}</dd>
            <dt className="text-soft">Longest loan</dt><dd className="font-semibold">30 days</dd>
          </dl>

          <Link href={`/dashboard?item=${r.id}`} className="btn btn-ink mt-8 w-full sm:w-auto">
            Borrow this
          </Link>
          {none && <p className="mt-3 text-soft">Every unit is out. You can ask again when one comes back.</p>}
        </div>
      </article>
    </div>
  );
}
