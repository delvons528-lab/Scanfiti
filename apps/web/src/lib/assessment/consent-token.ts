import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ASSESSMENT_CONSENT_VERSION } from "@scanfiti/shared";
import { getAssessmentEncryptionKey } from "./encryption";

interface ConsentTokenPayload {
  version: typeof ASSESSMENT_CONSENT_VERSION;
  grantedAt: string;
  nonce: string;
}

function sign(encodedPayload: string): Buffer {
  return createHmac("sha256", getAssessmentEncryptionKey())
    .update("scanfiti-assessment-consent-v1.")
    .update(encodedPayload)
    .digest();
}

export function issueAssessmentConsentToken(now = new Date()): { token: string; grantedAt: string } {
  const grantedAt = now.toISOString();
  const payload: ConsentTokenPayload = {
    version: ASSESSMENT_CONSENT_VERSION,
    grantedAt,
    nonce: randomBytes(16).toString("base64url"),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(encodedPayload).toString("base64url");
  return { token: `${encodedPayload}.${signature}`, grantedAt };
}

export function verifyAssessmentConsentToken(token: string): Date | null {
  const [encodedPayload, encodedSignature, extra] = token.split(".");
  if (!encodedPayload || !encodedSignature || extra !== undefined) return null;

  let signature: Buffer;
  let payload: ConsentTokenPayload;
  try {
    signature = Buffer.from(encodedSignature, "base64url");
    const expectedSignature = sign(encodedPayload);
    if (signature.length !== expectedSignature.length || !timingSafeEqual(signature, expectedSignature)) return null;
    const rawPayload: unknown = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    if (typeof rawPayload !== "object" || rawPayload === null) return null;
    const candidate = rawPayload as Partial<ConsentTokenPayload>;
    if (candidate.version !== ASSESSMENT_CONSENT_VERSION || typeof candidate.grantedAt !== "string" || typeof candidate.nonce !== "string") return null;
    payload = candidate as ConsentTokenPayload;
  } catch {
    return null;
  }

  const grantedAt = new Date(payload.grantedAt);
  return Number.isNaN(grantedAt.getTime()) ? null : grantedAt;
}
