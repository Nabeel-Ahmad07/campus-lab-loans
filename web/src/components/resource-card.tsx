import Link from "next/link";
import type { Resource } from "@/lib/types";
import { ToolArt } from "./tool-art";
import { availabilityText, UnitRack } from "./unit-rack";

/** A drawer front: the drawing on top, the label plate below. */
export function ResourceCard({ resource }: { resource: Resource }) {
  const none = resource.available === 0;
  return (
    <article className="group relative flex flex-col bg-white focus-within:z-10 hover:z-10">
      <div className={`grid h-32 place-items-center transition-colors duration-200 sm:h-40 ${none ? "bg-paper" : "bg-paper group-hover:bg-board"}`}>
        <ToolArt
          kind={resource.kind}
          silhouette={none}
          className={`size-24 transition-transform duration-300 ease-settle ${none ? "text-line" : "group-hover:-translate-y-2 group-hover:scale-110"}`}
        />
      </div>
      <div className="flex grow flex-col p-3 sm:p-4">
        <h2 className="text-lg font-bold leading-tight [font-stretch:105%]">
          <Link href={`/resources/${resource.id}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-ink">
            {resource.name}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-soft">{resource.location}</p>
        <div className="mt-auto pt-4">
          <UnitRack total={resource.quantity} available={resource.available} />
          <p className={`mt-2 text-sm font-semibold ${none ? "text-stop" : "text-go"}`}>{availabilityText(resource)}</p>
        </div>
      </div>
    </article>
  );
}
