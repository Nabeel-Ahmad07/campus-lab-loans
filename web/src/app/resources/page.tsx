import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ResourceCard } from "@/components/resource-card";
import { ResourceFilters } from "@/components/resource-filters";
import { api } from "@/lib/api";
import { requestLogger } from "@/lib/logger";
import type { PageMeta, Resource } from "@/lib/types";

export const metadata: Metadata = { title: "Equipment" };

// SSR: rendered for every request, never cached, because unit counts change with each loan.
// There is no loading.tsx here: with one, Next 15.5 sometimes fetched new results and never showed them.
export const dynamic = "force-dynamic";

const PER_PAGE = 8;

type Search = { page?: string; q?: string; category?: string };

function listUrl({ q, category, page }: { q: string; category: string; page: number }) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (category) p.set("category", category);
  if (page > 1) p.set("page", String(page));
  return `/resources${p.size ? `?${p}` : ""}`;
}

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<Record<keyof Search, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? "";
  const q = one(raw.q).trim();
  const category = one(raw.category);
  const page = Math.max(1, Number.parseInt(one(raw.page), 10) || 1);

  const query = new URLSearchParams({ page: String(page), limit: String(PER_PAGE), q, category });
  const { data } = await api<{ data: Resource[]; meta: PageMeta }>(`/resources?${query}`, {
    ...requestLogger(await headers()),
    cache: "no-store",
  });
  const { data: resources, meta } = data;
  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Equipment</h1>
      <ResourceFilters q={q} category={category} />
      <p role="status" className="mt-6 text-soft">
        {meta.total === 0 ? "No matches" : `${meta.total} ${meta.total === 1 ? "item" : "items"}`}
        {q && ` for "${q}"`}
        {category && ` in ${category}`}
      </p>

      {resources.length === 0 ? (
        <div className="mt-4 rounded-xl border-2 border-dashed border-line px-6 py-14 text-center">
          <p className="text-lg font-semibold">Nothing on the shelves matches that.</p>
          <p className="mt-1 text-soft">Try a shorter word, such as &quot;camera&quot; or &quot;board&quot;.</p>
          <Link href="/resources" className="btn btn-line mt-6">Show all equipment</Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-0.5 overflow-hidden rounded-xl border-2 border-ink bg-paper lg:grid-cols-4">
          {resources.map((r) => (
            <li key={r.id} className="grid bg-white shadow-[0_0_0_2px_var(--color-ink)]">
              <ResourceCard resource={r} />
            </li>
          ))}
        </ul>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {page > 1 && <Link href={listUrl({ q, category, page: page - 1 })} className="btn btn-small min-h-11 hover:bg-paper">Previous</Link>}
          {pages.map((n) => (
            <Link
              key={n}
              href={listUrl({ q, category, page: n })}
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              className={`grid size-11 place-items-center rounded-md border-2 font-semibold transition-colors ${n === page ? "border-ink bg-board" : "border-line hover:border-ink"}`}
            >
              {n}
            </Link>
          ))}
          {page < meta.totalPages && <Link href={listUrl({ q, category, page: page + 1 })} className="btn btn-small min-h-11 hover:bg-paper">Next</Link>}
        </nav>
      )}
    </div>
  );
}
