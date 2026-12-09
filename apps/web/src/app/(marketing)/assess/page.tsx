import type { Metadata } from "next";
import Link from "next/link";
import { siteCopy } from "@/lib/copy";
import { isAssessmentPublic } from "@/lib/assessment/config";
import { AssessmentEntryClient } from "@/components/assessment/AssessmentEntryClient";
import { AssessmentDraftBanner } from "@/components/assessment/AssessmentDraftBanner";
import styles from "@/components/assessment/assessment.module.css";
import { EmergencyStrip } from "@/components/marketing/EmergencyStrip";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Patient assessment",
  robots: { index: false, follow: false },
};

export default function AssessmentPage() {
  const assessmentPublic = isAssessmentPublic();
  const draftMode = process.env.NODE_ENV !== "production";
  const content = assessmentPublic
    ? <AssessmentEntryClient previewMode={draftMode} />
    : (
      <>
      <AssessmentDraftBanner visible={draftMode} />
      <main className={styles.page} id="main-content">
        <section className={styles.comingSoon} aria-labelledby="assessment-title">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />A clearer first step</p>
          <h1 id="assessment-title">The assessment pathways are ready for clinical review.</h1>
          <p>Guided questions for X-ray, ultrasound, CT and MRI are available in the local development preview. A licensed radiologist must review the questions and safety rules before patient results open. The assessment organizes a conversation with a clinician; it does not diagnose or order a scan.</p>
          <Link href="/#waitlist" className="button button-dark">{siteCopy.navigation.waitlist}</Link>
          <p className={styles.emergencyNote}>If this may be an emergency, call 999 / 112 or go to the nearest emergency department now.</p>
        </section>
      </main>
      </>
    );

  return (
    <>
      <EmergencyStrip />
      <Header />
      {content}
      <Footer />
    </>
  );
}
