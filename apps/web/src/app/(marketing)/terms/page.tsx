import type { Metadata } from "next";
import { LegalPageContent } from "@/components/marketing/LegalPageContent";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPageContent
      eyebrow="SCANF / TERMS"
      title="Terms"
      intro="These pre-launch notes describe the current Scanfiti website and waitlist. Final terms are still being prepared."
      reviewNote="The organization responsible for the service, final service scope, user support and other terms must be confirmed and reviewed before public launch. This page is not a complete set of final terms."
      sections={[
        {
          title: "General information",
          paragraphs: ["Scanfiti shares general educational information about imaging options. It does not diagnose or treat a health condition, and it does not replace advice from a qualified clinician. A clinician should confirm which scan, if any, is appropriate for you."],
        },
        {
          title: "Urgent medical needs",
          paragraphs: ["Do not use this website for an emergency. In Kenya, call 999 or 112, or go to the nearest emergency department."],
        },
        {
          title: "The waitlist",
          paragraphs: ["Joining the waitlist asks Scanfiti to contact you with updates. It does not book a consultation or scan, guarantee a launch date or service availability, or confirm a price. The form collects contact details only; do not use it to send symptoms or medical history."],
        },
      ]}
    />
  );
}
