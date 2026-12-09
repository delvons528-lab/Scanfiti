import { NextResponse, type NextRequest } from "next/server";
import { assessmentInputSchema, ASSESSMENT_CONSENT_VERSION, toAssessmentEngineInput } from "@scanfiti/shared";
import { assess } from "@scanfiti/triage-engine";
import { verifyAssessmentConsentToken } from "@/lib/assessment/consent-token";
import { isAssessmentPublic } from "@/lib/assessment/config";
import { readLimitedJson, RequestBodyTooLargeError, isSameOrigin } from "@/lib/assessment/request";
import { persistCompletedAssessment } from "@/lib/assessment/service";
import { getClientRateLimitKey, InMemoryRateLimiter } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { getVerifiedUser } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const globalForAssessmentRateLimit = globalThis as typeof globalThis & {
  scanfitiAssessmentRateLimiter?: InMemoryRateLimiter;
};
const assessmentRateLimiter = globalForAssessmentRateLimit.scanfitiAssessmentRateLimiter
  ?? new InMemoryRateLimiter(8, 60_000);
if (process.env.NODE_ENV !== "production") globalForAssessmentRateLimit.scanfitiAssessmentRateLimiter = assessmentRateLimiter;

function noStoreJson(body: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  return NextResponse.json(body, {
    ...init,
    headers,
  });
}

export async function POST(request: NextRequest) {
  if (!isAssessmentPublic()) return noStoreJson({ message: "Assessment is not available." }, { status: 404 });
  if (!isSameOrigin(request)) return noStoreJson({ message: "Request not allowed." }, { status: 403 });

  const rateLimit = assessmentRateLimiter.check(getClientRateLimitKey(
    request.headers.get("x-forwarded-for"),
    request.headers.get("x-real-ip"),
  ));
  if (!rateLimit.allowed) {
    return noStoreJson({ message: "Please wait a moment before trying again." }, {
      status: 429,
      headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
    });
  }

  let payload: unknown;
  try {
    payload = await readLimitedJson(request);
  } catch (error: unknown) {
    if (error instanceof RequestBodyTooLargeError) return noStoreJson({ message: "The assessment submission is too large." }, { status: 413 });
    return noStoreJson({ message: "Please check your answers and try again." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null || !("assessment" in payload) || !("consentToken" in payload)) {
    return noStoreJson({ message: "Please check your answers and try again." }, { status: 400 });
  }
  const record = payload as { assessment: unknown; consentToken: unknown };
  if (typeof record.consentToken !== "string") return noStoreJson({ message: "Please confirm consent before continuing." }, { status: 400 });

  const parsed = assessmentInputSchema.safeParse(record.assessment);
  if (!parsed.success || parsed.data.consent.version !== ASSESSMENT_CONSENT_VERSION) {
    return noStoreJson({ message: "Please check your answers and try again." }, { status: 400 });
  }
  const consentAt = verifyAssessmentConsentToken(record.consentToken);
  if (!consentAt) return noStoreJson({ message: "Please confirm consent before continuing." }, { status: 403 });

  const result = assess(toAssessmentEngineInput(parsed.data));
  try {
    let ownerAuthId: string | null = null;
    try {
      ownerAuthId = (await getVerifiedUser())?.id ?? null;
    } catch {
      // Preserve guest access when the optional auth provider cannot be reached.
    }
    const { assessmentId, guestAssessmentId } = await persistCompletedAssessment(parsed.data, result, consentAt, ownerAuthId);
    return noStoreJson({ ...(ownerAuthId ? { assessmentId } : {}), guestAssessmentId, result }, { status: 201 });
  } catch {
    logger.error({ event: "assessment_persistence_failed" }, "Assessment could not be persisted.");
    return noStoreJson({ message: "We could not save this assessment. Please try again." }, { status: 503 });
  }
}
