import type { Metadata } from "next";
import { EmergencyStrip } from "@/components/marketing/EmergencyStrip";
import { AfterJoinSection } from "@/components/marketing/AfterJoinSection";
import { AudienceSection } from "@/components/marketing/AudienceSection";
import { CostSection } from "@/components/marketing/CostSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FeaturesSection } from "@/components/marketing/FeaturesSection";
import { Footer } from "@/components/marketing/Footer";
import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { PartnersSection } from "@/components/marketing/PartnersSection";
import { RevealMotion } from "@/components/marketing/Reveal";
import { PaymentSection } from "@/components/marketing/PaymentSection";
import { ProblemSection } from "@/components/marketing/ProblemSection";
import { SafetySection } from "@/components/marketing/SafetySection";
import { ScansSection } from "@/components/marketing/ScansSection";
import { StepsSection } from "@/components/marketing/StepsSection";
import { WaitlistSection } from "@/components/marketing/WaitlistSection";
import { siteCopy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Imaging guidance for your next conversation",
  description: "Learn about X-ray, Ultrasound, CT and MRI options to discuss with a clinician. General guidance only, not a diagnosis.",
  alternates: { canonical: "/" },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Scanfiti",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://scanfiti.example",
  description: "General educational guidance about imaging options to discuss with a clinician.",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: siteCopy.faq.items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

function jsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function MarketingPage() {
  return (
    <RevealMotion>
    <div className="marketing-page">
      <EmergencyStrip />
      <Header />
      <div aria-hidden="true" className="scroll-progress" />
      <main id="main-content">
        <Hero />
        <ProblemSection />
        <StepsSection />
        <ScansSection />
        <SafetySection />
        <FeaturesSection />
        <CostSection />
        <AudienceSection />
        <AfterJoinSection />
        <PartnersSection />
        <PaymentSection />
        <WaitlistSection />
        <FaqSection />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
    </div>
    </RevealMotion>
  );
}
