CREATE TYPE "CaseUrgency" AS ENUM ('EMERGENCY', 'REVIEW', 'ROUTINE');

ALTER TABLE "cases"
  ALTER COLUMN "patientProfileId" DROP NOT NULL,
  ADD COLUMN "assessmentRecordId" UUID,
  ADD COLUMN "urgency" "CaseUrgency" NOT NULL DEFAULT 'REVIEW',
  ADD COLUMN "modalities" "Modality"[] NOT NULL DEFAULT ARRAY[]::"Modality"[],
  ADD COLUMN "hasSafetyFlags" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "cases_assessmentRecordId_key" ON "cases"("assessmentRecordId");
CREATE INDEX "cases_journeyStage_createdAt_idx" ON "cases"("journeyStage", "createdAt");
CREATE INDEX "cases_urgency_createdAt_idx" ON "cases"("urgency", "createdAt");
CREATE INDEX "cases_hasSafetyFlags_createdAt_idx" ON "cases"("hasSafetyFlags", "createdAt");
CREATE INDEX "cases_modalities_gin_idx" ON "cases" USING GIN ("modalities");

ALTER TABLE "cases"
  ADD CONSTRAINT "cases_assessmentRecordId_fkey"
  FOREIGN KEY ("assessmentRecordId") REFERENCES "assessment_records"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "triage_rule_sets"
  ADD COLUMN "authorId" UUID,
  ADD COLUMN "approvedBy" UUID,
  ADD COLUMN "approvedAt" TIMESTAMPTZ(3);

CREATE INDEX "triage_rule_sets_active_createdAt_idx" ON "triage_rule_sets"("active", "createdAt");

ALTER TABLE "imaging_requests"
  ADD COLUMN "draftedBy" UUID,
  ADD COLUMN "clinicianName" VARCHAR(160),
  ADD COLUMN "contentSignature" VARCHAR(128),
  ADD COLUMN "urgency" "CaseUrgency" NOT NULL DEFAULT 'REVIEW',
  ADD COLUMN "referralRequired" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "attachments"
  ADD COLUMN "objectETag" VARCHAR(128);

CREATE OR REPLACE FUNCTION "reject_audit_log_mutation"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only';
END;
$$;

CREATE TRIGGER "audit_logs_no_update_or_delete"
BEFORE UPDATE OR DELETE ON "audit_logs"
FOR EACH ROW EXECUTE FUNCTION "reject_audit_log_mutation"();

CREATE TRIGGER "audit_logs_no_truncate"
BEFORE TRUNCATE ON "audit_logs"
FOR EACH STATEMENT EXECUTE FUNCTION "reject_audit_log_mutation"();
