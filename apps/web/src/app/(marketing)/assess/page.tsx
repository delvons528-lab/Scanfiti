import type { Metadata } from "next";
import Link from "next/link";
import { FOOTER_DISCLAIMER, siteCopy } from "@/lib/copy";
import { isAssessmentPublic } from "@/lib/assessment/config";
import { AssessmentEntryClient } from "@/components/assessment/AssessmentEntryClient";
import { AssessmentDraftBanner } from "@/components/assessment/AssessmentDraftBanner";
import styles from "@/components/assessment/assessment.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Patient assessment",
  robots: { index: false, follow: false },
};

export default function AssessmentPage() {
  if (!isAssessmentPublic()) {
    return (
      <main className={styles.page} id="main-content">
        <header className={styles.header}>
          <Link href="/" className={styles.wordmark} aria-label="Scanfiti home">Scanfiti</Link>
          <Link href="/#waitlist" className="button button-dark">{siteCopy.navigation.waitlist}</Link>
        </header>
        <AssessmentDraftBanner visible={process.env.NODE_ENV !== "production"} />
        <section className={styles.comingSoon} aria-labelledby="assessment-title">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />A clearer first step</p>
          <h1 id="assessment-title">The assessment pathways are ready for clinical review.</h1>
          <p>Guided questions for X-ray, ultrasound, CT and MRI are available in the local development preview. A licensed radiologist must review the questions and safety rules before patient results open. The assessment organizes a conversation with a clinician; it does not diagnose or order a scan.</p>
          <Link href="/#waitlist" className="button button-dark">{siteCopy.navigation.waitlist}</Link>
          <p className={styles.emergencyNote}>If this may be an emergency, call 999 / 112 or go to the nearest emergency department now.</p>
        </section>
        <footer className={styles.footer}><p>{FOOTER_DISCLAIMER}</p></footer>
      </main>
    );
  }

  return <AssessmentEntryClient footerDisclaimer={FOOTER_DISCLAIMER} previewMode={process.env.NODE_ENV !== "production"} />;
}
