import { NextResponse, type NextRequest } from "next/server";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { staffRoles } from "@/lib/auth/roles";
import { InvalidCaseFilterError, listStaffCases, parseCaseQueueFilters } from "@/lib/staff/cases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(request: NextRequest) {
  let staff;
  try {
    staff = await requireStaffRole(staffRoles);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return noStoreJson({ message: error.message }, error.status);
    return noStoreJson({ message: "Staff queue is temporarily unavailable." }, 503);
  }

  try {
    const filters = parseCaseQueueFilters(Object.fromEntries(request.nextUrl.searchParams));
    const cases = await listStaffCases(filters, staff.user.id);
    return noStoreJson({ cases });
  } catch (error: unknown) {
    if (error instanceof InvalidCaseFilterError) return noStoreJson({ message: error.message }, 400);
    return noStoreJson({ message: "Staff queue is temporarily unavailable." }, 503);
  }
}
