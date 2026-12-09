"use client";

import { useState } from "react";
import styles from "./staff.module.css";

export interface RecommendationDraftView {
  id: string;
  status: "DRAFT" | "SIGNED" | "VOID";
  recommendedModality: "XRAY" | "ULTRASOUND" | "CT" | "MRI" | null;
  protocol: string | null;
  contrastRequired: boolean | null;
  urgency: "EMERGENCY" | "REVIEW" | "ROUTINE";
  referralRequired: boolean;
  preparation: string;
  clinicianName: string | null;
  clinicianLicenseNumber: string | null;
  signedAt: string | null;
}

interface Values {
  modality: "" | "XRAY" | "ULTRASOUND" | "CT" | "MRI";
  protocol: string;
  contrastRequired: boolean;
  urgency: "EMERGENCY" | "REVIEW" | "ROUTINE";
  preparation: string;
  referralRequired: boolean;
}

const emptyValues: Values = { modality: "", protocol: "", contrastRequired: false, urgency: "REVIEW", preparation: "", referralRequired: false };

function valuesFrom(draft: RecommendationDraftView): Values {
  return {
    modality: draft.recommendedModality ?? "",
    protocol: draft.protocol ?? "",
    contrastRequired: draft.contrastRequired ?? false,
    urgency: draft.urgency,
    preparation: draft.preparation,
    referralRequired: draft.referralRequired,
  };
}

export function RecommendationBuilder({ caseId, canSign, initialDrafts }: { caseId: string; canSign: boolean; initialDrafts: RecommendationDraftView[] }) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<Values>(emptyValues);
  const [clinicianName, setClinicianName] = useState("");
  const [clinicianLicenseNumber, setClinicianLicenseNumber] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function edit(draft: RecommendationDraftView) {
    setEditingId(draft.id);
    setValues(valuesFrom(draft));
    setMessage("");
  }

  function reset() {
    setEditingId(null);
    setValues(emptyValues);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.modality) { setMessage("Choose a modality before saving."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch(editingId ? `/api/staff/recommendations/${editingId}` : `/api/staff/cases/${caseId}/recommendations`, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, modality: values.modality }),
      });
      const body = await response.json() as { recommendation?: Record<string, unknown>; message?: string };
      if (!response.ok || !body.recommendation) { setMessage(body.message ?? "Recommendation draft could not be saved."); return; }
      const saved = body.recommendation;
      const record: RecommendationDraftView = {
        id: String(saved.id), status: "DRAFT", recommendedModality: values.modality, protocol: values.protocol,
        contrastRequired: values.contrastRequired, urgency: values.urgency, referralRequired: values.referralRequired,
        preparation: values.preparation, clinicianName: null, clinicianLicenseNumber: null, signedAt: null,
      };
      setDrafts((items) => [record, ...items.filter((item) => item.id !== record.id)]);
      setEditingId(record.id);
      setMessage("Draft saved. A radiologist can sign it after review.");
    } catch { setMessage("Recommendation draft could not be saved. Try again."); }
    finally { setBusy(false); }
  }

  async function sign(id: string) {
    if (!clinicianName.trim() || !clinicianLicenseNumber.trim()) { setMessage("Enter the signing clinician name and licence number."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/staff/recommendations/${id}/sign`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clinicianName, clinicianLicenseNumber }),
      });
      const body = await response.json() as { recommendation?: Record<string, unknown>; message?: string };
      if (!response.ok || !body.recommendation) { setMessage(body.message ?? "Recommendation could not be signed."); return; }
      setDrafts((items) => items.map((item) => item.id === id ? { ...item, status: "SIGNED", clinicianName, clinicianLicenseNumber, signedAt: String(body.recommendation?.signedAt ?? new Date().toISOString()) } : item));
      setMessage("Recommendation signed. It is now available in the patient result portal.");
    } catch { setMessage("Recommendation could not be signed. Try again."); }
    finally { setBusy(false); }
  }

  return (
    <section className={styles.panel} aria-labelledby="recommendation-title">
      <h2 id="recommendation-title">Imaging recommendation</h2>
      <p className={styles.note}>A clinician must decide whether imaging is appropriate. The triage suggestion does not select the protocol or contrast.</p>
      <form className={styles.form} onSubmit={save}>
        <label>Confirmed modality<select required value={values.modality} onChange={(event) => setValues({ ...values, modality: event.target.value as Values["modality"] })}><option value="">Select modality</option><option value="XRAY">X-ray</option><option value="ULTRASOUND">Ultrasound</option><option value="CT">CT</option><option value="MRI">MRI</option></select></label>
        <label>Protocol<input required maxLength={500} value={values.protocol} onChange={(event) => setValues({ ...values, protocol: event.target.value })} /></label>
        <label>Urgency<select value={values.urgency} onChange={(event) => setValues({ ...values, urgency: event.target.value as Values["urgency"] })}><option value="EMERGENCY">Emergency</option><option value="REVIEW">Review</option><option value="ROUTINE">Routine</option></select></label>
        <label>Contrast required<select value={String(values.contrastRequired)} onChange={(event) => setValues({ ...values, contrastRequired: event.target.value === "true" })}><option value="false">No</option><option value="true">Yes</option></select></label>
        <label className={styles.fullWidth}>Preparation instructions<textarea maxLength={2000} rows={4} value={values.preparation} onChange={(event) => setValues({ ...values, preparation: event.target.value })} /></label>
        <label className={styles.checkbox}><input type="checkbox" checked={values.referralRequired} onChange={(event) => setValues({ ...values, referralRequired: event.target.checked })} />Referral required</label>
        <div className={styles.actions}><button disabled={busy} type="submit">{editingId ? "Save draft changes" : "Create draft"}</button>{editingId && <button disabled={busy} type="button" className={styles.secondary} onClick={reset}>New draft</button>}</div>
      </form>

      {canSign && <div className={styles.signer}><h3>Radiologist signature</h3><div className={styles.form}><label>Clinician name<input maxLength={160} value={clinicianName} onChange={(event) => setClinicianName(event.target.value)} /></label><label>Licence number<input maxLength={100} value={clinicianLicenseNumber} onChange={(event) => setClinicianLicenseNumber(event.target.value)} /></label></div></div>}
      {message && <p role="status" className={styles.message}>{message}</p>}

      <div className={styles.requestList}>
        <h3>Saved recommendations</h3>
        {drafts.length === 0 ? <p>No recommendations yet.</p> : drafts.map((draft) => (
          <article className={styles.requestCard} key={draft.id}>
            <div><strong>{draft.recommendedModality ?? "Modality not set"} · {draft.status}</strong><p>{draft.protocol ?? "No protocol recorded"} · {draft.urgency} urgency · contrast {draft.contrastRequired ? "yes" : "no"}</p>{draft.referralRequired && <p>Referral required</p>}{draft.signedAt && <p>Signed by {draft.clinicianName} · licence {draft.clinicianLicenseNumber}</p>}</div>
            {draft.status === "DRAFT" && <div className={styles.actions}><button type="button" className={styles.secondary} onClick={() => edit(draft)}>Edit draft</button>{canSign && <button disabled={busy} type="button" onClick={() => void sign(draft.id)}>Sign recommendation</button>}</div>}
          </article>
        ))}
      </div>
    </section>
  );
}
