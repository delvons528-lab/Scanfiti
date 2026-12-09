import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import { StaffAccessError, requireStaffRole } from "@/lib/auth/staff";
import { isSameOrigin, readLimitedJson, RequestBodyTooLargeError } from "@/lib/assessment/request";
import { createUploadPost, MAX_DICOM_UPLOAD_BYTES, MIN_DICOM_UPLOAD_BYTES } from "@/lib/uploads/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.enum(["application/dicom", "application/octet-stream"]),
  byteSize: z.number().int().min(MIN_DICOM_UPLOAD_BYTES).max(MAX_DICOM_UPLOAD_BYTES),
}).strict();

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/staff/cases/[id]/uploads">) {
  if (!isSameOrigin(request)) return json({ message: "Request not allowed." }, 403);
  try {
    const staff = await requireStaffRole(["RADIOGRAPHER", "RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"]);
    const { id: caseId } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(caseId)) return json({ message: "Case not found." }, 404);
    let body: unknown;
    try { body = await readLimitedJson(request, 2_000); }
    catch (error: unknown) { return json({ message: "Invalid upload request." }, error instanceof RequestBodyTooLargeError ? 413 : 400); }
    const parsed = schema.safeParse(body);
    if (!parsed.success || !parsed.data.filename.toLowerCase().endsWith(".dcm")) return json({ message: "Choose a DICOM .dcm file." }, 400);

    const prisma = getPrismaClient();
    const exists = await prisma.case.findFirst({ where: { id: caseId, deletedAt: null }, select: { id: true } });
    if (!exists) return json({ message: "Case not found." }, 404);
    const attachmentId = randomUUID();
    const key = `quarantine/${caseId}/${attachmentId}.dcm`;
    const upload = await createUploadPost(key, attachmentId, parsed.data.contentType);
    await prisma.$transaction(async (transaction) => {
      await transaction.attachment.create({ data: {
        id: attachmentId,
        caseId,
        uploadedBy: staff.user.id,
        objectKey: key,
        originalName: "upload.dcm",
        mimeType: parsed.data.contentType,
        byteSize: parsed.data.byteSize,
        scanStatus: "PENDING",
      } });
      await transaction.auditLog.create({ data: {
        actorId: staff.user.id,
        action: "ATTACHMENT_UPLOAD_CREATE",
        entityType: "Attachment",
        entityId: attachmentId,
        metadata: { caseId, byteSize: parsed.data.byteSize },
      } });
    });
    return json({ attachmentId, upload, maxBytes: MAX_DICOM_UPLOAD_BYTES, expiresInSeconds: 300 }, 201);
  } catch (error: unknown) {
    if (error instanceof StaffAccessError) return json({ message: error.message }, error.status);
    return json({ message: "Secure upload is temporarily unavailable." }, 503);
  }
}
