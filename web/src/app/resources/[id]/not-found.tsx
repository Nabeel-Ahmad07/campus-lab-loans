import { EmptySpot } from "@/components/empty-spot";

export default function EquipmentNotFound() {
  return (
    <EmptySpot
      kind="multimeter"
      title="No such equipment (404)"
      text="Nothing on our shelves has this number. It may have been taken out of service."
    />
  );
}
