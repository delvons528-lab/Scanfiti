import { getPrismaClient } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { DicomDeidentificationError, deidentifyDicom, hasDicomPart10Magic } from "@scanfiti/dicom";
import { MalwareDetectedError, scanWithClamAv } from "@/lib/uploads/clamav";
import { deleteStoredObject, MAX_DICOM_UPLOAD_BYTES, readObject, writeCleanObject } from "@/lib/uploads/storage";

async function markAttachmentFailure(attachmentId: string, scanStatus: "REJECTED" | "FAILED", action: string) {
  const prisma = getPrismaClient();
  await prisma.$transaction(async (transaction) => {
    const record = await transaction.attachment.findUnique({ where: { id: attachmentId }, select: { id: true, caseId: true, scanStatus: true } });
    if (!record || record.scanStatus !== "PENDING") return;
    await transaction.attachment.update({ where: { id: attachmentId }, data: { scanStatus, scannedAt: new Date() } });
    await transaction.auditLog.create({ data: { actorId: null, action, entityType: "Attachment", entityId: attachmentId, metadata: { caseId: record.caseId } } });
  });
}

export async function processAttachmentScan(attachmentId: string): Promise<void> {
  const prisma = getPrismaClient();
  const attachment = await prisma.attachment.findFirst({ where: { id: attachmentId, deletedAt: null }, select: { id: true, caseId: true, objectKey: true, objectETag: true, byteSize: true, scanStatus: true } });
  if (!attachment) return;
  const quarantineKey = `quarantine/${attachment.caseId}/${attachment.id}.dcm`;
  if (attachment.scanStatus === "CLEAN" || attachment.scanStatus === "REJECTED" || attachment.scanStatus === "FAILED") {
    await deleteStoredObject(quarantineKey);
    return;
  }
  if (attachment.scanStatus !== "PENDING") return;

  let cleanKey: string | null = null;
  try {
    if (!attachment.objectETag) throw new DicomDeidentificationError("Uploaded object was not locked at completion.");
    const source = await readObject(attachment.objectKey, attachment.objectETag);
    if (source.byteLength !== attachment.byteSize || source.byteLength > MAX_DICOM_UPLOAD_BYTES || !hasDicomPart10Magic(source)) {
      throw new DicomDeidentificationError("Uploaded DICOM failed worker verification.");
    }
    await scanWithClamAv(source);
    const deidentified = deidentifyDicom(source, attachment.caseId);
    if (deidentified.byteLength > MAX_DICOM_UPLOAD_BYTES) throw new DicomDeidentificationError("De-identified DICOM exceeds the configured size limit.");
    await scanWithClamAv(deidentified);

    cleanKey = `clean/${attachment.caseId}/${attachment.id}.dcm`;
    await writeCleanObject(cleanKey, deidentified);
    await prisma.$transaction(async (transaction) => {
      const update = await transaction.attachment.updateMany({
        where: { id: attachment.id, scanStatus: "PENDING", deletedAt: null },
        data: { objectKey: cleanKey!, objectETag: null, mimeType: "application/dicom", byteSize: deidentified.byteLength, scanStatus: "CLEAN", scannedAt: new Date() },
      });
      if (update.count !== 1) throw new Error("Attachment scan state changed during processing.");
      await transaction.auditLog.create({ data: {
        actorId: null,
        action: "ATTACHMENT_SCAN_CLEAN",
        entityType: "Attachment",
        entityId: attachment.id,
        metadata: { caseId: attachment.caseId },
      } });
    });
  } catch (error: unknown) {
    if (cleanKey) {
      try { await deleteStoredObject(cleanKey); } catch { /* A dangling clean object is never linked or served. */ }
    }
    if (error instanceof MalwareDetectedError || error instanceof DicomDeidentificationError) {
      const rejected = error instanceof MalwareDetectedError;
      await markAttachmentFailure(attachment.id, "REJECTED", rejected ? "ATTACHMENT_SCAN_MALWARE_REJECT" : "ATTACHMENT_SCAN_DEID_REJECT");
      await deleteStoredObject(quarantineKey);
      return;
    }
    throw error;
  }
  try { await deleteStoredObject(quarantineKey); }
  catch { logger.error({ event: "attachment_quarantine_delete_failed" }, "Processed quarantine object could not be removed."); }
}

export async function markAttachmentScanFailed(attachmentId: string) {
  try {
    const attachment = await getPrismaClient().attachment.findUnique({ where: { id: attachmentId }, select: { id: true, caseId: true } });
    await markAttachmentFailure(attachmentId, "FAILED", "ATTACHMENT_SCAN_FAILED");
    if (attachment) await deleteStoredObject(`quarantine/${attachment.caseId}/${attachment.id}.dcm`);
  } catch {
    logger.error({ event: "attachment_scan_final_status_failed" }, "Attachment scan could not be marked as failed.");
  }
}
