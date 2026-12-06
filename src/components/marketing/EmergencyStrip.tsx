import { Siren } from "lucide-react";
import { siteCopy } from "@/lib/copy";

export function EmergencyStrip() {
  return (
    <aside className="emergency-strip" aria-label="Emergency information">
      <Siren size={17} strokeWidth={2.2} aria-hidden="true" />
      <p>{siteCopy.emergency}</p>
    </aside>
  );
}
