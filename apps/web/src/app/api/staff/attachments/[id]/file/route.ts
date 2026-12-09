import { NextResponse, type NextRequest } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { readObject } from "@/lib/uploads/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(_request: NextRequest, context: RouteContext<"/api/staff/attachments/[id]/file">) {
  try {
    const staff = await requireStaffRole(["RADIOGRAPHER", "RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ message: "Attachment not found." }, 404);
    const prisma = getPrismaClient();
    const attachment = await prisma.$transaction(async (transaction) => {
      const record = await transaction.attachment.findFirst({ where: { id, deletedAt: null, scanStatus: "CLEAN" }, select: { id: true, caseId: true, objectKey: true, mimeType: true } });
      if (!record) return null;
      await transaction.auditLog.create({ data: {
        actorId: staff.user.id,
        action: "ATTACHMENT_EXPORT",
        entityType: "Attachment",
        entityId: record.id,
        metadata: { caseId: record.caseId, format: "dicom" },
      } });
      return record;
    });
    if (!attachment) return json({ message: "Clean attachment not found." }, 404);
    const file = await readObject(attachment.objectKey);
    const body = new Uint8Array(file.byteLength);
    body.set(file);
    return new Response(body.buffer, { headers: {
      "Content-Type": "application/dicom",
      "Content-Disposition": "inline; filename=scan.dcm",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    } });
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    return json({ message: "Attachment is temporarily unavailable." }, 503);
  }
}
