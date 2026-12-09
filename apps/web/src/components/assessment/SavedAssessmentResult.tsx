"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import type { AssessmentResult, Outcome } from "@scanfiti/triage-engine";
import { downloadAssessmentPdf } from "@/lib/assessment/pdf";
import styles from "./assessment.module.css";

type LoadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; result: AssessmentResult; hasSignedRecommendation: boolean };

const outcomeValues: readonly Outcome[] = ["SUGGESTION", "CLINICIAN_REVIEW", "NO_SAFE_SUGGESTION", "EMERGENCY"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStringFields(value: unknown, fields: readonly string[]): boolean {
  return isRecord(value) && fields.every((field) => typeof value[field] === "string");
}

function isAssessmentResult(value: unknown): value is AssessmentResult {
  if (!isRecord(value) || !outcomeValues.some((outcome) => outcome === value.status)) return false;
  if (typeof value.ruleVersionId !== "string" || typeof value.message !== "string" || typeof value.displayMessage !== "string") return false;
  if (!Array.isArray(value.options) || !value.options.every((option) => hasStringFields(option, ["modality", "examination", "reason", "clinicalReview"]))) return false;
  if (!Array.isArray(value.whyNot) || !value.whyNot.every((entry) => hasStringFields(entry, ["modality", "reason", "level"]))) return false;
  if (!Array.isArray(value.safetyFlags) || !value.safetyFlags.every((flag) => hasStringFields(flag, ["id", "label", "detail", "level"]))) return false;
  if (!Array.isArray(value.prepChecklists) || !value.prepChecklists.every((checklist) => isRecord(checklist) && typeof checklist.modality === "string" && Array.isArray(checklist.items) && checklist.items.every((item) => typeof item === "string"))) return false;
  if (!Array.isArray(value.ruleTrace)) return false;
  if (value.indicativeExaminations !== undefined && (!Array.isArray(value.indicativeExaminations) || !value.indicativeExaminations.every((item) => hasStringFields(item, ["modality", "examination", "reason", "clinicalReview"])))) return false;
  return true;
}

export function SavedAssessmentResult({ accessId }: { accessId: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/assessments/${encodeURIComponent(accessId)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404) return { status: "missing" } as const;
        if (!response.ok) return { status: "error" } as const;
        const payload: unknown = await response.json();
        if (!isRecord(payload) || !isAssessmentResult(payload.result)) return { status: "error" } as const;
        return { status: "ready", result: payload.result, hasSignedRecommendation: payload.hasSignedRecommendation === true } as const;
      })
      .then((nextState) => {
        if (!controller.signal.aborted) setState(nextState);
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [accessId]);

  if (state.status === "loading") {
    return <p className={styles.loading} role="status">Loading your saved result…</p>;
  }

  if (state.status === "missing" || state.status === "error") {
    return (
      <section className={styles.resultCard} role={state.status === "missing" ? "status" : "alert"}>
        <p className={styles.resultEyebrow}>Saved assessment</p>
        <h1>Saved result unavailable</h1>
        <p>We couldn’t find this result or you may not have access to it. Check the private reference or log in to the account that owns it.</p>
        {state.status === "error" && <p>Please try again later.</p>}
      </section>
    );
  }

  const { result } = state;
  const emergency = result.status === "EMERGENCY";
  return (
    <article className={styles.resultCard} aria-labelledby="saved-result-title">
      <p className={styles.resultEyebrow}>Saved assessment</p>
      <h1 id="saved-result-title">{emergency ? "Please get emergency help now." : "Your saved result"}</h1>
      <div className={styles.resultBanner} role={emergency ? "alert" : "status"}>
        <div>
          <strong>{result.status.replaceAll("_", " ")}</strong>
          <p>{result.displayMessage}</p>
          <p>{result.message}</p>
        </div>
      </div>

      {emergency && (
        <section className={styles.resultSection} aria-labelledby="saved-emergency-title">
          <h2 id="saved-emergency-title">Get urgent help now</h2>
          <p>Do not delay care to arrange a scan. The emergency team decides what is needed.</p>
          <a className={styles.emergencyCall} href="tel:999">Call 999</a>
          {result.indicativeExaminations && result.indicativeExaminations.length > 0 && (
            <>
              <h3>For information only: imaging the emergency team may use</h3>
              <ul className={styles.indicativeList}>
                {result.indicativeExaminations.map((item) => <li key={`${item.modality}-${item.examination}`}><strong>{item.examination}</strong><span>{item.reason}</span></li>)}
              </ul>
            </>
          )}
        </section>
      )}

      {result.options.length > 0 && (
        <section className={styles.resultSection} aria-labelledby="saved-options-title">
          <h2 id="saved-options-title">Options to discuss with a clinician</h2>
          {result.options.map((option) => (
            <article className={styles.scanOption} key={`${option.modality}-${option.rank}`}>
              <p className={styles.modalityLabel}>{option.modality.replaceAll("_", " ")}</p>
              <h3>{option.examination}</h3>
              <p>{option.reason}</p>
            </article>
          ))}
        </section>
      )}

      {result.safetyFlags.length > 0 && (
        <section className={styles.resultSection} aria-labelledby="saved-flags-title">
          <h2 id="saved-flags-title">Safety information for the clinician</h2>
          <ul className={styles.checklist}>
            {result.safetyFlags.map((flag) => <li key={flag.id}><strong>{flag.label}:</strong> {flag.detail}</li>)}
          </ul>
        </section>
      )}

      {result.prepChecklists.length > 0 && (
        <section className={styles.resultSection} aria-labelledby="saved-prep-title">
          <h2 id="saved-prep-title">Preparation reminders</h2>
          {result.prepChecklists.map((checklist) => (
            <div key={checklist.modality}>
              <h3>{checklist.modality.replaceAll("_", " ")}</h3>
              <ul className={styles.checklist}>{checklist.items.map((item, index) => <li key={`${checklist.modality}-${index}`}>{item}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {result.whyNot.length > 0 && (
        <details className={styles.resultAccordion}>
          <summary>Why not these options?</summary>
          <ul className={styles.whyNotList}>{result.whyNot.map((entry) => <li key={entry.modality}><strong>{entry.modality}:</strong> {entry.reason}</li>)}</ul>
        </details>
      )}

      <section className={styles.resultSection} aria-labelledby="saved-actions-title">
        <h2 id="saved-actions-title">Your next step</h2>
        {emergency ? <p>Seek emergency care now. Do not delay to arrange a scan.</p> : <p>A clinician confirms whether imaging is appropriate and which scan, if any, is needed.</p>}
        <div className={styles.actionLinks}>
          <button type="button" className={styles.actionLink} onClick={() => downloadAssessmentPdf(result, accessId)}><Download size={17} aria-hidden="true" />Download summary</button>
          {state.hasSignedRecommendation && <a className={styles.actionLink} href={`/api/assessments/${encodeURIComponent(accessId)}/recommendation.pdf`} referrerPolicy="no-referrer">Download signed imaging recommendation</a>}
          <Link href="/" className={styles.actionLink}>Back to home</Link>
        </div>
      </section>

      <p className={styles.resultDisclaimer}>This is general triage guidance, not a diagnosis or scan order. All clinical rules are awaiting review.</p>
    </article>
  );
}
