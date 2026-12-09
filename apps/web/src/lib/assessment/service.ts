import { createHash, randomBytes } from "node:crypto";
import { ASSESSMENT_CONSENT_VERSION, type AssessmentInput } from "@scanfiti/shared";
import type { AssessmentResult } from "@scanfiti/triage-engine";
import type { AssessmentCaseSummary, AssessmentRecord } from "@/lib/repositories/assessment";
import { decryptAssessmentPayload, encryptAssessmentPayload } from "./encryption";
import { getAssessmentRepository } from "@/lib/repositories/assessment-index";

export async function persistCompletedAssessment(
  input: AssessmentInput,
  result: AssessmentResult,
  consentAt: Date,
  ownerAuthId: string | null = null,
): Promise<{ assessmentId: string; guestAssessmentId: string }> {
  const guestAssessmentId = randomBytes(32).toString("base64url");
  const guestTokenHash = createHash("sha256").update(guestAssessmentId).digest("hex");
  const encrypted = encryptAssessmentPayload({ input, result });
  const repository = await getAssessmentRepository();

  const saved = await repository.save({
    ownerAuthId,
    guestTokenHash,
    ruleVersionId: result.ruleVersionId,
    ciphertext: encrypted.ciphertext,
    iv: encrypted.iv,
    authTag: encrypted.authTag,
    consentVersion: ASSESSMENT_CONSENT_VERSION,
    consentAt,
  }, getCaseSummary(result));

  return { assessmentId: saved.id, guestAssessmentId };
}

function getCaseSummary(result: AssessmentResult): AssessmentCaseSummary {
  const urgency = result.status === "EMERGENCY"
    ? "EMERGENCY"
    : result.status === "SUGGESTION"
      ? "ROUTINE"
      : "REVIEW";
  const journeyStage = result.status === "EMERGENCY"
    ? "EMERGENCY_REDIRECTED"
    : result.status === "NO_SAFE_SUGGESTION"
      ? "NO_SAFE_SUGGESTION"
      : "TRIAGED";

  return {
    journeyStage,
    urgency,
    modalities: [...new Set(result.options.map((option) => option.modality))],
    hasSafetyFlags: result.safetyFlags.length > 0,
  };
}

export async function getCompletedAssessment(
  accessId: string,
  ownerAuthId: string | null,
): Promise<{ result: AssessmentResult; hasSignedRecommendation: boolean } | null> {
  const repository = await getAssessmentRepository();
  const guestTokenHash = createHash("sha256").update(accessId).digest("hex");
  const guestRecord = await repository.findByGuestTokenHash(guestTokenHash);
  if (guestRecord) return {
    result: decryptRecordResult(guestRecord),
    hasSignedRecommendation: await repository.recordView(guestRecord.id, ownerAuthId),
  };
  if (!ownerAuthId || !isUuid(accessId)) return null;

  const ownerRecord = await repository.findById(accessId);
  if (!ownerRecord || ownerRecord.ownerAuthId !== ownerAuthId) return null;
  return {
    result: decryptRecordResult(ownerRecord),
    hasSignedRecommendation: await repository.recordView(ownerRecord.id, ownerAuthId),
  };
}

function decryptRecordResult(record: AssessmentRecord): AssessmentResult {
  const payload = decryptAssessmentPayload<{ result: AssessmentResult }>({
    ciphertext: Buffer.from(record.ciphertext),
    iv: Buffer.from(record.iv),
    authTag: Buffer.from(record.authTag),
  });
  return payload.result;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
