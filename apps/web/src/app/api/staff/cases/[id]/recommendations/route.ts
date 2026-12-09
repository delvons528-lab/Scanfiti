import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin, readLimitedJson, RequestBodyTooLargeError } from "@/lib/assessment/request";
import { createRecommendationDraft, RecommendationWorkflowError } from "@/lib/staff/recommendations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const recommendationSchema = z.object({
  modality: z.enum(["XRAY", "ULTRASOUND", "CT", "MRI"]),
  protocol: z.string().trim().min(1).max(500),
  contrastRequired: z.boolean(),
  urgency: z.enum(["EMERGENCY", "REVIEW", "ROUTINE"]),
  preparation: z.string().trim().max(2000),
  referralRequired: z.boolean(),
}).strict();

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/staff/cases/[id]/recommendations">) {
  if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
  try {
    const staff = await requireStaffRole(["RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ message: "Case not found." }, 404);
    let body: unknown;
    try { body = await readLimitedJson(request, 12_000); }
    catch (error: unknown) { return json({ message: "Invalid recommendation." }, error instanceof RequestBodyTooLargeError ? 413 : 400); }
    const parsed = recommendationSchema.safeParse(body);
    if (!parsed.success) return json({ message: "Invalid recommendation." }, 400);
    const draft = await createRecommendationDraft(id, parsed.data, staff.user.id);
    return json({ recommendation: draft }, 201);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    if (error instanceof RecommendationWorkflowError) return json({ message: error.message }, error.status);
    return json({ message: "Recommendation draft could not be saved." }, 503);
  }
}
