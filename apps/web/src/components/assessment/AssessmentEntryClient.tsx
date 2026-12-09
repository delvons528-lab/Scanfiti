"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./assessment.module.css";
import { AssessmentDraftBanner } from "./AssessmentDraftBanner";

const AssessmentWizard = dynamic(() => import("./AssessmentWizard"), {
  loading: () => <p className={styles.loading} role="status">Loading the assessment…</p>,
});

export function AssessmentEntryClient({ previewMode = false }: { previewMode?: boolean }) {
  return (
    <div className={styles.page}>
      <AssessmentDraftBanner visible={previewMode} />
      <main className={styles.main} id="main-content">
        <Link href="/" className={styles.homeLink}>← Back to home</Link>
        <Suspense fallback={<p className={styles.loading} role="status">Loading the assessment…</p>}>
          <AssessmentWizard />
        </Suspense>
      </main>
    </div>
  );
}
