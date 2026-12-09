import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin, readLimitedJson, RequestBodyTooLargeError } from "@/lib/assessment/request";
import { RecommendationWorkflowError, signRecommendation } from "@/lib/staff/recommendations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  clinicianName: z.string().trim().min(2).max(160),
  clinicianLicenseNumber: z.string().trim().min(3).max(100).regex(/^[A-Za-z0-9./ -]+$/),
}).strict();

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/staff/recommendations/[id]/sign">) {
  if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
  try {
    const staff = await requireStaffRole(["RADIOLOGIST", "ADMIN"]);
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ message: "Recommendation not found." }, 404);
    let body: unknown;
    try { body = await readLimitedJson(request, 4_000); }
    catch (error: unknown) { return json({ message: "Invalid signing information." }, error instanceof RequestBodyTooLargeError ? 413 : 400); }
    const parsed = schema.safeParse(body);
    if (!parsed.success) return json({ message: "Invalid signing information." }, 400);
    const recommendation = await signRecommendation(id, { name: parsed.data.clinicianName, licenseNumber: parsed.data.clinicianLicenseNumber }, staff.user.id);
    return json({ recommendation });
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    if (error instanceof RecommendationWorkflowError) return json({ message: error.message }, error.status);
    return json({ message: "Recommendation could not be signed." }, 503);
  }
}
