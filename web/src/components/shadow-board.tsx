"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { ToolArt } from "./tool-art";

type Tool = { id: number; name: string; kind: string; size: string };

// Ids match the API's demo equipment.
const TOOLS: Tool[] = [
  { id: 1, name: "Digital oscilloscope", kind: "oscilloscope", size: "col-span-2 row-span-2" },
  { id: 2, name: "Digital multimeter", kind: "multimeter", size: "" },
  { id: 3, name: "Soldering station", kind: "soldering", size: "" },
  { id: 11, name: "DSLR camera", kind: "camera", size: "col-span-2 row-span-2" },
  { id: 8, name: "Optical mouse", kind: "mouse", size: "" },
  { id: 14, name: "USB microphone", kind: "microphone", size: "" },
  { id: 4, name: "Arduino Uno kit", kind: "arduino", size: "" },
  { id: 15, name: "Wi-Fi router", kind: "router", size: "" },
  { id: 5, name: "Raspberry Pi 5", kind: "raspberry", size: "" },
  { id: 12, name: "Camera tripod", kind: "tripod", size: "" },
  { id: 10, name: "VR headset", kind: "headset", size: "" },
  { id: 13, name: "Portable projector", kind: "projector", size: "" },
];

/** Click a tool, or drag it down to the tray. Its outline stays on the board until it comes back. */
export function ShadowBoard() {
  const [taken, setTaken] = useState<number[]>([11]);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  const start = useRef({ x: 0, y: 0, moved: false });
  const tray = useRef<HTMLDivElement>(null);

  const take = (id: number) => setTaken((t) => [...t.filter((x) => x !== id), id].slice(-4));
  const putBack = (id: number) => setTaken((t) => t.filter((x) => x !== id));

  const handlers = (id: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      start.current = { x: e.clientX, y: e.clientY, moved: false };
      if (e.pointerType === "mouse" && e.button === 0) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id, x: 0, y: 0 });
      }
    },
    onPointerMove: (e: PointerEvent) => {
      if (drag?.id !== id) return;
      const x = e.clientX - start.current.x;
      const y = e.clientY - start.current.y;
      if (Math.hypot(x, y) > 6) start.current.moved = true;
      setDrag({ id, x, y });
    },
    onPointerUp: (e: PointerEvent) => {
      if (drag?.id !== id) return;
      const box = tray.current?.getBoundingClientRect();
      if (start.current.moved && box && e.clientY > box.top - 30) take(id);
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
    // Also fires for the keyboard and for touch. A drag that ended elsewhere is not a click.
    onClick: () => {
      if (!start.current.moved) take(id);
      start.current.moved = false;
    },
  });

  return (
    <div className="rounded-xl border-2 border-ink">
      <ul className="pegboard grid grid-flow-dense grid-cols-4 gap-1 rounded-t-[10px] p-3 sm:grid-cols-6 sm:p-5">
        {TOOLS.map((t) => {
          const out = taken.includes(t.id);
          const dragging = drag?.id === t.id;
          return (
            <li key={t.id} className={`relative grid aspect-square place-items-center ${t.size}`}>
              <ToolArt kind={t.kind} silhouette className="absolute inset-[9%] size-[82%] text-board-deep" />
              {!out && (
                <button
                  type="button"
                  title={t.name}
                  aria-label={`Take ${t.name} off the board`}
                  {...handlers(t.id)}
                  style={dragging ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(-4deg)` } : undefined}
                  className={`settle relative size-full select-none rounded-lg p-[9%] ${
                    dragging ? "z-20 cursor-grabbing drop-shadow-[0_14px_8px_rgb(18_32_58/0.35)]" : "transition-transform duration-200 ease-settle hover:-translate-y-1.5 hover:drop-shadow-[0_8px_4px_rgb(18_32_58/0.3)]"
                  }`}
                >
                  <ToolArt kind={t.kind} className="pointer-events-none size-full" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div ref={tray} className={`rounded-b-[10px] border-t-2 border-ink p-4 transition-colors ${drag && start.current.moved ? "bg-wait-wash" : "bg-white"}`}>
        {taken.length === 0 ? (
          <p className="flex min-h-14 items-center text-soft">The tray is empty. Click a tool, or drag it here.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2" aria-label="Tools in your tray">
            {taken.map((id) => {
              const t = TOOLS.find((x) => x.id === id)!;
              return (
                <li key={id} className="settle flex min-h-14 items-center gap-3 rounded-md bg-paper p-2 pr-1">
                  <ToolArt kind={t.kind} className="size-9 shrink-0" />
                  <Link href={`/resources/${id}`} className="grow font-semibold leading-tight underline decoration-board decoration-3 underline-offset-4 hover:decoration-ink">
                    {t.name}
                  </Link>
                  <button type="button" onClick={() => putBack(id)} aria-label={`Put ${t.name} back`} className="min-h-11 rounded-md px-2.5 text-sm font-medium text-soft hover:bg-white hover:text-ink">
                    Put back
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
