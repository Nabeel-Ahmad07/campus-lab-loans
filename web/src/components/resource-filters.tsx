"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { CATEGORIES } from "@/lib/types";

/** Search as you type. The URL holds the state, so results can be shared and the back button works. */
export function ResourceFilters({ q, category }: { q: string; category: string }) {
  const router = useRouter();
  const [text, setText] = useState(q);
  const [busy, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the URL when it changes from outside (back button, "Show all equipment").
  const [seen, setSeen] = useState(q);
  if (q !== seen) {
    setSeen(q);
    if (q !== text.trim()) setText(q);
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  function go(next: { q?: string; category?: string }) {
    clearTimeout(timer.current);
    const value = { q: text.trim(), category, ...next };
    const params = new URLSearchParams(Object.entries(value).filter(([, v]) => v));
    startTransition(() => router.replace(`/resources${params.size ? `?${params}` : ""}`, { scroll: false }));
  }

  return (
    <form
      role="search"
      action="/resources"
      className="mt-6 grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        go({});
      }}
    >
      {category && <input type="hidden" name="category" value={category} />}
      <div className="relative max-w-xl">
        <label htmlFor="q" className="sr-only">Search equipment</label>
        <input
          id="q"
          name="q"
          type="search"
          value={text}
          maxLength={100}
          autoComplete="off"
          placeholder="Search by name, use or category"
          className="field py-3 text-lg"
          onChange={(e) => {
            const value = e.target.value;
            setText(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => go({ q: value.trim() }), 300);
          }}
        />
        {busy && (
          <span aria-hidden="true" className="absolute inset-x-1 bottom-0.5 h-1 overflow-hidden rounded-full">
            <span className="block h-full w-1/4 -translate-x-full animate-[sweep_900ms_linear_infinite] bg-board" />
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
        {["", ...CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => go({ category: c })}
            className={`min-h-10 rounded-full border-2 px-4 text-sm font-semibold transition-colors ${category === c ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {c || "All"}
          </button>
        ))}
      </div>
    </form>
  );
}
