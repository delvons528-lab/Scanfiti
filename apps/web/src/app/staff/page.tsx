import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth/staff";
import { listStaffCases, parseCaseQueueFilters, type CaseQueueFilterInput } from "@/lib/staff/cases";
import { StaffAccessError } from "@/lib/auth/staff";
import styles from "./staff.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StaffQueuePage({ searchParams }: PageProps<"/staff">) {
  const staff = await getStaffSession();
  if (!staff) redirect("/account?staffAccess=denied");

  const rawFilters = await searchParams as CaseQueueFilterInput;
  let filters;
  try {
    filters = parseCaseQueueFilters(rawFilters);
  } catch {
    filters = {};
  }

  let cases;
  try {
    cases = await listStaffCases(filters, staff.user.id);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) redirect("/account?staffAccess=denied");
    throw error;
  }

  return (
    <main id="main-content" className={styles.staffPage}>
      <header className={styles.staffHeader}>
        <div><p className={styles.kicker}>Scanfiti staff</p><h1>Intake queue</h1></div>
        <div className={styles.staffNav}>{["CLINICAL_REVIEWER", "ADMIN"].includes(staff.role) && <Link href="/staff/rules">Triage rule review</Link>}<p className={styles.staffRole}>{staff.role.replaceAll("_", " ")}</p></div>
      </header>

      <form className={styles.filters} action="/staff" method="get" aria-label="Filter intake queue">
        <label>Urgency<select name="urgency" defaultValue={filters.urgency ?? ""}><option value="">All urgencies</option><option value="EMERGENCY">Emergency</option><option value="REVIEW">Review</option><option value="ROUTINE">Routine</option></select></label>
        <label>Modality<select name="modality" defaultValue={filters.modality ?? ""}><option value="">All modalities</option><option value="XRAY">X-ray</option><option value="ULTRASOUND">Ultrasound</option><option value="CT">CT</option><option value="MRI">MRI</option></select></label>
        <label>Safety flags<select name="flags" defaultValue={filters.hasSafetyFlags === undefined ? "" : String(filters.hasSafetyFlags)}><option value="">Any</option><option value="true">Has flags</option><option value="false">No flags</option></select></label>
        <label>Status<select name="status" defaultValue={filters.journeyStage ?? ""}><option value="">All statuses</option><option value="IDENTIFIED">Identified</option><option value="COMPLAINT_CAPTURED">Complaint captured</option><option value="SAFETY_SCREENED">Safety screened</option><option value="TRIAGED">Triaged</option><option value="EMERGENCY_REDIRECTED">Emergency redirected</option><option value="NO_SAFE_SUGGESTION">No safe suggestion</option><option value="CONSULT_BOOKED">Consult booked</option><option value="CONSULT_COMPLETED">Consult completed</option><option value="IMAGING_REQUEST_ISSUED">Imaging request issued</option><option value="PREP_SENT">Prep sent</option><option value="SCAN_ATTENDED">Scan attended</option><option value="REPORT_RECEIVED">Report received</option><option value="FOLLOW_UP_DONE">Follow-up done</option><option value="CANCELLED">Cancelled</option></select></label>
        <button type="submit">Apply filters</button>
      </form>

      <section className={styles.queue} aria-label="Cases">
        <p className={styles.queueCount}>{cases.length} {cases.length === 1 ? "case" : "cases"} shown{cases.length === 100 ? " (latest 100)" : ""}</p>
        {cases.length === 0 ? <p className={styles.emptyState}>No cases match these filters.</p> : (
          <ul className={styles.caseList}>
            {cases.map((caseRecord) => (
              <li key={caseRecord.id} className={styles.caseCard}>
                <Link href={`/staff/cases/${caseRecord.id}`} className={styles.caseLink}>
                  <div className={styles.caseTopline}><strong>{caseRecord.patientProfile?.fullName ?? "Guest assessment"}</strong><span data-urgency={caseRecord.urgency}>{caseRecord.urgency}</span></div>
                  <p>{caseRecord.modalities.length ? caseRecord.modalities.join(" · ") : "No modality suggested"} · {caseRecord.hasSafetyFlags ? "Safety flags present" : "No safety flags"}</p>
                  <p className={styles.caseMeta}>{caseRecord.journeyStage.replaceAll("_", " ")} · {caseRecord.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Nairobi" })} EAT</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
