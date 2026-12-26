type Props = {
  total: number;
  available: number;
  /** Units the user is asking for, shown on top of the rack. */
  asking?: number;
  className?: string;
};

/**
 * One slot per unit: solid when it is on the shelf, an empty outline when it is out on loan.
 * Slots asked for beyond what is on the shelf turn red.
 */
export function UnitRack({ total, available, asking = 0, className = "" }: Props) {
  const short = Math.min(Math.max(asking - available, 0), 30);
  const slots = Array.from({ length: total + Math.max(asking - total, 0) }, (_, i) => {
    if (i < Math.min(asking, available)) return "border-ink bg-board";
    if (i < available) return "border-ink bg-ink";
    if (i < asking) return "border-stop bg-stop";
    return "border-soft/50 border-dashed bg-transparent";
  }).slice(0, 30);
  return (
    <div aria-hidden="true" data-short={short || undefined} className={`flex flex-wrap gap-1 ${className}`}>
      {slots.map((s, i) => (
        <span key={i} className={`h-4 w-2.5 rounded-[2px] border transition-colors duration-200 ${s}`} />
      ))}
    </div>
  );
}

export function availabilityText({ quantity, available }: { quantity: number; available: number }) {
  return available === 0 ? "All out on loan" : `${available} of ${quantity} available`;
}
