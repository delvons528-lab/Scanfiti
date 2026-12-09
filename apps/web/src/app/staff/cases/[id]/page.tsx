import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth/staff";
import { getStaffCase } from "@/lib/staff/cases";
import { DicomUpload } from "@/components/staff/DicomUpload";
import { RecommendationBuilder, type RecommendationDraftView } from "@/components/staff/RecommendationBuilder";
import { BodyMapSnapshot } from "@/components/staff/BodyMapSnapshot";
import styles from "../../staff.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StaffCasePage({ params }: PageProps<"/staff/cases/[id]">) {
  const staff = await getStaffSession();
  if (!staff) redirect("/account?staffAccess=denied");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const caseRecord = await getStaffCase(id, staff.user.id);
  if (!caseRecord) notFound();

  const bodyRegion = caseRecord.assessment?.input.bodyRegion;
  const canDraft = ["RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"].includes(staff.role);
  const canSign = ["RADIOLOGIST", "ADMIN"].includes(staff.role);
  const recommendations: RecommendationDraftView[] = caseRecord.imagingRequests.map((request) => ({
    id: request.id,
    status: request.status,
    recommendedModality: request.recommendedModality,
    protocol: request.protocol,
    contrastRequired: request.contrastRequired,
    urgency: request.urgency,
    referralRequired: request.referralRequired,
    preparation: request.preparation,
    clinicianName: request.clinicianName,
    clinicianLicenseNumber: request.clinicianLicenseNumber,
    signedAt: request.signedAt?.toISOString() ?? null,
  }));

  return (
    <main id="main-content" className={styles.casePage}>
      <Link className={styles.backLink} href="/staff">← Back to intake queue</Link>
      <header className={styles.caseHeader}>
        <div><p className={styles.kicker}>Case {caseRecord.id}</p><h1>{caseRecord.patientProfile?.fullName ?? "Guest assessment"}</h1></div>
        <div className={styles.caseBadges}><span>{caseRecord.urgency}</span><span>{caseRecord.journeyStage.replaceAll("_", " ")}</span></div>
      </header>

      <section className={styles.detailPanel} aria-labelledby="patient-details-title">
        <h2 id="patient-details-title">Patient details</h2>
        {caseRecord.patientProfile ? <dl className={styles.detailGrid}>
          <div><dt>Date of birth</dt><dd>{caseRecord.patientProfile.dateOfBirth.toLocaleDateString("en-GB", { timeZone: "Africa/Nairobi" })}</dd></div>
          <div><dt>Sex</dt><dd>{caseRecord.patientProfile.sex}</dd></div>
          <div><dt>Email</dt><dd>{caseRecord.patientProfile.email ?? "Not recorded"}</dd></div>
          <div><dt>Phone</dt><dd>{caseRecord.patientProfile.phone ?? "Not recorded"}</dd></div>
        </dl> : <p>This case is linked to a guest assessment without a patient profile.</p>}
      </section>

      <div className={styles.caseColumns}>
        <section className={styles.detailPanel} aria-labelledby="body-snapshot-title">
          <h2 id="body-snapshot-title">Body-map snapshot</h2>
          {bodyRegion ? <div className={styles.snapshotContent}><BodyMapSnapshot selection={bodyRegion} /><dl className={styles.snapshotGrid}>
            <div><dt>Area</dt><dd>{bodyRegion.region.replaceAll("_", " ")}</dd></div>
            <div><dt>Sub-area</dt><dd>{bodyRegion.subregion.replaceAll("_", " ")}</dd></div>
            <div><dt>Side</dt><dd>{bodyRegion.side.replaceAll("_", " ")}</dd></div>
            <div><dt>View selected</dt><dd>{bodyRegion.view}</dd></div>
          </dl></div> : <p>No body-map selection was saved.</p>}
        </section>
        <section className={styles.detailPanel} aria-labelledby="triage-title">
          <h2 id="triage-title">Triage outcome</h2>
          <p>{caseRecord.assessment?.result.displayMessage ?? "No assessment result is linked."}</p>
          {caseRecord.assessment?.result.safetyFlags.length ? <ul className={styles.flagList}>{caseRecord.assessment.result.safetyFlags.map((flag) => <li key={flag.id}><strong>{flag.label}</strong><span>{flag.detail}</span></li>)}</ul> : <p>No safety flags were recorded.</p>}
        </section>
      </div>

      <section className={styles.detailPanel} aria-labelledby="rule-trace-title">
        <h2 id="rule-trace-title">Rule trace</h2>
        {!caseRecord.assessment?.result.ruleTrace.length ? <p>No rule trace is available.</p> : <div className={styles.traceList}>
          {caseRecord.assessment.result.ruleTrace.map((entry) => <article key={entry.ruleId}><div><strong>{entry.ruleId}</strong><span>{entry.state.replaceAll("_", " ")} · review {entry.clinicalReview}</span></div><p>{entry.detail}</p></article>)}
        </div>}
        {caseRecord.assessmentRecord && <p className={styles.mutedText}>Ruleset version {caseRecord.assessmentRecord.ruleVersionId}</p>}
      </section>

      <section className={styles.detailPanel} aria-labelledby="attachments-title">
        <h2 id="attachments-title">DICOM attachments</h2>
        {caseRecord.attachments.length ? <ul className={styles.attachmentList}>{caseRecord.attachments.map((attachment) => <li key={attachment.id}>
          <div><strong>{attachment.originalName}</strong><span>{(attachment.byteSize / (1024 * 1024)).toFixed(1)} MiB · {attachment.scanStatus} · {attachment.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Nairobi" })} EAT</span></div>
          {attachment.scanStatus === "CLEAN" ? <Link className={styles.backLink} href={`/staff/cases/${caseRecord.id}/attachments/${attachment.id}`}>Open in image viewer</Link> : <p>Not available to view until malware scanning and de-identification pass.</p>}
        </li>)}</ul> : <p>No DICOM files have been uploaded.</p>}
        <DicomUpload caseId={caseRecord.id} />
      </section>

      {canDraft && <RecommendationBuilder caseId={caseRecord.id} canSign={canSign} initialDrafts={recommendations} />}
    </main>
  );
}
