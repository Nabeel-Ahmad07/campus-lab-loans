import Link from "next/link";
import type { ReactNode } from "react";
import { ToolArt } from "./tool-art";

/** Full-page message next to an empty spot on the board. Used for 404 and "no access". */
export function EmptySpot({ kind, title, text, action }: { kind: string; title: string; text: string; action?: ReactNode }) {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 pt-12 sm:px-6 md:grid-cols-[2fr_3fr] md:pt-20">
      <div className="pegboard grid aspect-square max-w-80 place-items-center rounded-xl border-2 border-ink">
        <ToolArt kind={kind} silhouette className="size-2/3 text-board-deep" />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-[50ch] text-lg text-soft">{text}</p>
        <div className="mt-8 flex flex-wrap gap-3">{action ?? <Link href="/resources" className="btn btn-ink">Browse equipment</Link>}</div>
      </div>
    </section>
  );
}
