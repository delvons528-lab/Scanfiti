import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { CONTACT_PHONE } from "@/lib/copy";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <main className="legal-page" id="main-content">
      <div className="page-container legal-content">
        <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />SCANF / CONTACT</p>
        <h1>Contact Scanfiti</h1>
        <p className="legal-intro">For questions about Scanfiti, call us at the number below.</p>
        <a className="button button-dark contact-call" href={`tel:${CONTACT_PHONE.e164}`}>
          <Phone size={17} aria-hidden="true" />Call {CONTACT_PHONE.display}
        </a>
        <p className="contact-emergency-note">For a medical emergency, call 999 / 112 or go to the nearest emergency department. Scanfiti is not for emergencies.</p>
      </div>
    </main>
  );
}
