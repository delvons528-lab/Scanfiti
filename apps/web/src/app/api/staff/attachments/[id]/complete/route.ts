import { NextResponse, type NextRequest } from "next/server";
import { hasDicomPart10Magic } from "@scanfiti/dicom";
import { getPrismaClient } from "@/lib/prisma";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin } from "@/lib/assessment/request";
import { getAttachmentScanQueue } from "@/lib/uploads/queue";
import { inspectQuarantineObject, MAX_DICOM_UPLOAD_BYTES, MIN_DICOM_UPLOAD_BYTES } from "@/lib/uploads/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/staff/attachments/[id]/complete">) {
  if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
  try {
    const staff = await requireStaffRole(["RADIOGRAPHER", "RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ message: "Attachment not found." }, 404);
    const prisma = getPrismaClient();
    const attachment = await prisma.attachment.findFirst({ where: { id, deletedAt: null }, select: { id: true, caseId: true, objectKey: true, byteSize: true, mimeType: true, scanStatus: true } });
    if (!attachment) return json({ message: "Attachment not found." }, 404);
    if (attachment.scanStatus !== "PENDING") return json({ message: attachment.scanStatus === "CLEAN" ? "Upload has already been processed." : "Upload cannot be processed." }, 409);
    const inspected = await inspectQuarantineObject(attachment.objectKey);
    if (inspected.size < MIN_DICOM_UPLOAD_BYTES || inspected.size > MAX_DICOM_UPLOAD_BYTES || inspected.size !== attachment.byteSize || inspected.contentType !== attachment.mimeType || inspected.attachmentId !== attachment.id || !inspected.etag || !hasDicomPart10Magic(inspected.magicBytes)) {
      return json({ message: "Uploaded file did not pass intake validation." }, 400);
    }
    await prisma.attachment.update({ where: { id: attachment.id }, data: { objectETag: inspected.etag } });
    await getAttachmentScanQueue().add("scan-and-deidentify", { attachmentId: attachment.id }, { jobId: attachment.id });
    await prisma.auditLog.create({ data: {
      actorId: staff.user.id,
      action: "ATTACHMENT_SCAN_QUEUE",
      entityType: "Attachment",
      entityId: attachment.id,
      metadata: { caseId: attachment.caseId },
    } });
    return json({ attachmentId: attachment.id, scanStatus: "PENDING" }, 202);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    return json({ message: "Upload could not be queued for security scanning." }, 503);
  }
}
