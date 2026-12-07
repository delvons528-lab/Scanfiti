import { NextResponse, type NextRequest } from "next/server";
import { emergencyCheckProgressSchema } from "@scanfiti/shared";
import { assessEmergencyCheck, EMERGENCY_MESSAGE } from "@scanfiti/triage-engine";
import { isAssessmentPublic } from "@/lib/assessment/config";
import { isSameOrigin, readLimitedJson } from "@/lib/assessment/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isAssessmentPublic()) return NextResponse.json({ message: "Assessment is not available." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Request not allowed." }, { status: 403, headers: { "Cache-Control": "no-store" } });

  let payload: unknown;
  try {
    payload = await readLimitedJson(request, 2_048);
  } catch {
    return NextResponse.json({ message: "Please check the emergency answers." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const parsed = emergencyCheckProgressSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ message: "Please check the emergency answers." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  if (!assessEmergencyCheck(parsed.data)) return NextResponse.json({ status: "CONTINUE" }, { status: 200, headers: { "Cache-Control": "no-store" } });

  return NextResponse.json({ status: "EMERGENCY", message: EMERGENCY_MESSAGE, options: [] }, { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } });
}
