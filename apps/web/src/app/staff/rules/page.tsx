import { redirect } from "next/navigation";
import { clinicalRuleRegistry } from "@scanfiti/triage-engine";
import { getStaffSession } from "@/lib/auth/staff";
import { listTriageRuleSets } from "@/lib/staff/rules";
import { RulesManager, type RuleSetView } from "./RulesManager";
import styles from "./rules.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StaffRulesPage() {
  const staff = await getStaffSession();
  if (!staff || !["CLINICAL_REVIEWER", "ADMIN"].includes(staff.role)) redirect("/account?staffAccess=denied");
  const records = await listTriageRuleSets();
  const rules: RuleSetView[] = records.map((record) => {
    const value = typeof record.rules === "object" && record.rules !== null && !Array.isArray(record.rules)
      ? record.rules as { ruleIds?: unknown; rationale?: unknown }
      : {};
    return {
      id: record.id,
      version: record.version,
      ruleIds: Array.isArray(value.ruleIds) ? value.ruleIds.filter((id): id is string => typeof id === "string") : [],
      rationale: typeof value.rationale === "string" ? value.rationale : "",
      active: record.active,
      authorId: record.authorId,
      approvedBy: record.approvedBy,
      approvedAt: record.approvedAt?.toISOString() ?? null,
      createdAt: record.createdAt.toISOString(),
    };
  });

  return (
    <main id="main-content" className={styles.page}>
      <p className={styles.kicker}>Scanfiti staff · clinical governance</p>
      <h1>Triage rule review</h1>
      <p className={styles.intro}>Draft changes are reviewed by a different staff member before approval. Approval records the reviewed rule set; changes to the live triage engine still require a reviewed code release.</p>
      <RulesManager actorId={staff.user.id} ruleCatalog={clinicalRuleRegistry.map(({ id, summary }) => ({ id, summary }))} rules={rules} />
    </main>
  );
}
