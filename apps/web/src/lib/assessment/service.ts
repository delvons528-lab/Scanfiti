import { createHash, randomBytes } from "node:crypto";
import { ASSESSMENT_CONSENT_VERSION, type AssessmentInput } from "@scanfiti/shared";
import type { AssessmentResult } from "@scanfiti/triage-engine";
import { encryptAssessmentPayload } from "./encryption";
import { getAssessmentRepository } from "@/lib/repositories/assessment-index";

export async function persistCompletedAssessment(
  input: AssessmentInput,
  result: AssessmentResult,
  consentAt: Date,
): Promise<{ guestAssessmentId: string }> {
  const guestAssessmentId = randomBytes(32).toString("base64url");
  const guestTokenHash = createHash("sha256").update(guestAssessmentId).digest("hex");
  const encrypted = encryptAssessmentPayload({ input, result });
  const repository = await getAssessmentRepository();

  await repository.save({
    guestTokenHash,
    ruleVersionId: result.ruleVersionId,
    ciphertext: encrypted.ciphertext,
    iv: encrypted.iv,
    authTag: encrypted.authTag,
    consentVersion: ASSESSMENT_CONSENT_VERSION,
    consentAt,
  });

  return { guestAssessmentId };
}
