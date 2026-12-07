"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./assessment.module.css";

const AssessmentWizard = dynamic(() => import("./AssessmentWizard"), {
  loading: () => <p className={styles.loading} role="status">Loading the assessment…</p>,
});

export function AssessmentEntryClient({ footerDisclaimer, previewMode = false }: { footerDisclaimer: string; previewMode?: boolean }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark} aria-label="Scanfiti home">Scanfiti</Link>
        <Link href="/" className={styles.homeLink}>Back to Scanfiti</Link>
      </header>
      {previewMode && <div className={styles.previewNotice} role="note">Development preview: scan pathways are provisional and have not completed clinical review.</div>}
      <div className={styles.emergencyBar} role="note">
        For urgent symptoms, call 999 / 112 or go to the nearest emergency department.
      </div>
      <main className={styles.main} id="main-content">
        <Suspense fallback={<p className={styles.loading} role="status">Loading the assessment…</p>}>
          <AssessmentWizard />
        </Suspense>
      </main>
      <footer className={styles.footer}><p>{footerDisclaimer}</p></footer>
    </div>
  );
}
