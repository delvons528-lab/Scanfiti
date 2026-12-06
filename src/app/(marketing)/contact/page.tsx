import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/marketing/LegalPlaceholder";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return <LegalPlaceholder title="Contact" />;
}
