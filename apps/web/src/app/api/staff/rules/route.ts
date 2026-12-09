import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin, readLimitedJson, RequestBodyTooLargeError } from "@/lib/assessment/request";
import { ruleIds, createRuleDraft, listTriageRuleSets, type RuleId } from "@/lib/staff/rules";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const editorRoles = ["CLINICAL_REVIEWER", "ADMIN"] as const;
const draftSchema = z.object({
  version: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9._-]+$/),
  ruleIds: z.array(z.string()).min(1).max(50),
  rationale: z.string().trim().min(5).max(2000),
}).strict();

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET() {
  try {
    await requireStaffRole(editorRoles);
    return json({ rules: await listTriageRuleSets() });
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    return json({ message: "Rule drafts are temporarily unavailable." }, 503);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
    const staff = await requireStaffRole(editorRoles);
    let body: unknown;
    try { body = await readLimitedJson(request, 12_000); }
    catch (error: unknown) { return json({ message: "Invalid rule draft." }, error instanceof RequestBodyTooLargeError ? 413 : 400); }
    const parsed = draftSchema.safeParse(body);
    if (!parsed.success || parsed.data.ruleIds.some((id) => !ruleIds.includes(id as RuleId)) || new Set(parsed.data.ruleIds).size !== parsed.data.ruleIds.length) return json({ message: "Invalid rule draft." }, 400);
    const draft = await createRuleDraft({ ...parsed.data, ruleIds: parsed.data.ruleIds as RuleId[] }, staff.user.id);
    return json({ draft }, 201);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    return json({ message: "Rule draft could not be saved." }, 503);
  }
}
