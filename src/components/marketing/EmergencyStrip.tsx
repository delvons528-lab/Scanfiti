import { Phone, Siren } from "lucide-react";
import { CONTACT_PHONE, siteCopy } from "@/lib/copy";

export function EmergencyStrip() {
  return (
    <div className="emergency-strip">
      <aside className="emergency-info" aria-label="Emergency information">
        <Siren size={17} strokeWidth={2.2} aria-hidden="true" />
        <p>{siteCopy.emergency}</p>
      </aside>
      <a className="emergency-contact" href={`tel:${CONTACT_PHONE.e164}`}>
        <Phone size={14} strokeWidth={2.2} aria-hidden="true" />
        <span>Contact Scanfiti: <strong>{CONTACT_PHONE.display}</strong></span>
      </a>
    </div>
  );
}
