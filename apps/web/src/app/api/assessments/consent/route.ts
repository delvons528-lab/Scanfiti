import { NextResponse, type NextRequest } from "next/server";
import { ASSESSMENT_CONSENT_VERSION } from "@scanfiti/shared";
import { issueAssessmentConsentToken } from "@/lib/assessment/consent-token";
import { isAssessmentPublic } from "@/lib/assessment/config";
import { isSameOrigin, readLimitedJson } from "@/lib/assessment/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isAssessmentPublic()) return NextResponse.json({ message: "Assessment is not available." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Request not allowed." }, { status: 403, headers: { "Cache-Control": "no-store" } });

  let payload: unknown;
  try {
    payload = await readLimitedJson(request, 1_024);
  } catch {
    return NextResponse.json({ message: "Please confirm consent before continuing." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  if (typeof payload !== "object" || payload === null || !("accepted" in payload) || !("version" in payload)) {
    return NextResponse.json({ message: "Please confirm consent before continuing." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const consent = payload as { accepted: unknown; version: unknown };
  if (consent.accepted !== true || consent.version !== ASSESSMENT_CONSENT_VERSION) {
    return NextResponse.json({ message: "Please confirm consent before continuing." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const issued = issueAssessmentConsentToken();
    return NextResponse.json(issued, { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return NextResponse.json({ message: "Consent could not be recorded. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
