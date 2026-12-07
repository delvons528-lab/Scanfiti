import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/marketing/LegalPlaceholder";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return <LegalPlaceholder title="Terms" />;
}
