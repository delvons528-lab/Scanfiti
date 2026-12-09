import { NextResponse, type NextRequest } from "next/server";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin } from "@/lib/assessment/request";
import { approveRuleDraft, RuleWorkflowError } from "@/lib/staff/rules";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/staff/rules/[id]/approve">) {
  if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
  try {
    const staff = await requireStaffRole(["CLINICAL_REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ message: "Rule draft not found." }, 404);
    return json({ rule: await approveRuleDraft(id, staff.user.id) });
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    if (error instanceof RuleWorkflowError) return json({ message: error.message }, error.status);
    return json({ message: "Rule approval could not be saved." }, 503);
  }
}
