import { getPrismaClient } from "@/lib/prisma";
import { type AssessmentCaseSummary, type AssessmentRecordWrite, type AssessmentRepository } from "./assessment";

const prisma = getPrismaClient();

export const prismaAssessmentRepository: AssessmentRepository = {
  async save(record: AssessmentRecordWrite, caseSummary: AssessmentCaseSummary) {
    const saved = await prisma.$transaction(async (transaction) => {
      const assessmentRecord = await transaction.assessmentRecord.create({ data: {
        ...record,
        ciphertext: Uint8Array.from(record.ciphertext),
        iv: Uint8Array.from(record.iv),
        authTag: Uint8Array.from(record.authTag),
      } });
      await transaction.case.create({ data: {
        assessmentRecordId: assessmentRecord.id,
        journeyStage: caseSummary.journeyStage,
        urgency: caseSummary.urgency,
        modalities: caseSummary.modalities,
        hasSafetyFlags: caseSummary.hasSafetyFlags,
      } });
      await transaction.auditLog.create({ data: {
        actorId: record.ownerAuthId,
        action: "ASSESSMENT_CREATE",
        entityType: "AssessmentRecord",
        entityId: assessmentRecord.id,
        metadata: { source: "patient-assessment" },
      } });
      return assessmentRecord;
    });
    return {
      ...saved,
      ciphertext: Uint8Array.from(saved.ciphertext),
      iv: Uint8Array.from(saved.iv),
      authTag: Uint8Array.from(saved.authTag),
    };
  },

  async findByGuestTokenHash(guestTokenHash: string) {
    const record = await prisma.assessmentRecord.findUnique({ where: { guestTokenHash } });
    return record ? {
      ...record,
      ciphertext: Uint8Array.from(record.ciphertext),
      iv: Uint8Array.from(record.iv),
      authTag: Uint8Array.from(record.authTag),
    } : null;
  },

  async findById(id: string) {
    const record = await prisma.assessmentRecord.findUnique({ where: { id } });
    return record ? {
      ...record,
      ciphertext: Uint8Array.from(record.ciphertext),
      iv: Uint8Array.from(record.iv),
      authTag: Uint8Array.from(record.authTag),
    } : null;
  },

  async recordView(id: string, actorId: string | null) {
    return prisma.$transaction(async (transaction) => {
      const caseRecord = await transaction.case.findFirst({
        where: { assessmentRecordId: id, deletedAt: null },
        select: { id: true, imagingRequests: { where: { status: "SIGNED" }, select: { id: true }, take: 1 } },
      });
      await transaction.auditLog.create({
        data: { actorId, action: "ASSESSMENT_VIEW", entityType: "AssessmentRecord", entityId: id, metadata: { source: "patient-result" } },
      });
      return Boolean(caseRecord?.imagingRequests.length);
    });
  },
};
