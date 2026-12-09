import { getPrismaClient } from "@/lib/prisma";
import { decryptAssessmentPayload } from "@/lib/assessment/encryption";
import type { AssessmentInput } from "@scanfiti/shared";
import type { AssessmentResult } from "@scanfiti/triage-engine";
import { decryptRecommendationPreparation } from "@/lib/staff/recommendations";

export const caseUrgencies = ["EMERGENCY", "REVIEW", "ROUTINE"] as const;
export const caseModalities = ["XRAY", "ULTRASOUND", "CT", "MRI"] as const;
export const caseStages = [
  "IDENTIFIED", "COMPLAINT_CAPTURED", "SAFETY_SCREENED", "TRIAGED", "CONSULT_BOOKED",
  "CONSULT_COMPLETED", "IMAGING_REQUEST_ISSUED", "PREP_SENT", "SCAN_ATTENDED", "REPORT_RECEIVED",
  "FOLLOW_UP_DONE", "EMERGENCY_REDIRECTED", "NO_SAFE_SUGGESTION", "CANCELLED",
] as const;

export type CaseUrgencyFilter = typeof caseUrgencies[number];
export type CaseModalityFilter = typeof caseModalities[number];
export type CaseStageFilter = typeof caseStages[number];

export interface CaseQueueFilters {
  urgency?: CaseUrgencyFilter;
  modality?: CaseModalityFilter;
  hasSafetyFlags?: boolean;
  journeyStage?: CaseStageFilter;
}

export interface CaseQueueFilterInput {
  urgency?: string | string[];
  modality?: string | string[];
  flags?: string | string[];
  status?: string | string[];
}

export class InvalidCaseFilterError extends Error {
  constructor() {
    super("Invalid case queue filter.");
    this.name = "InvalidCaseFilterError";
  }
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCaseQueueFilters(input: CaseQueueFilterInput): CaseQueueFilters {
  const urgency = firstValue(input.urgency);
  const modality = firstValue(input.modality);
  const flags = firstValue(input.flags);
  const status = firstValue(input.status);

  if (urgency && !caseUrgencies.some((value) => value === urgency)) throw new InvalidCaseFilterError();
  if (modality && !caseModalities.some((value) => value === modality)) throw new InvalidCaseFilterError();
  if (status && !caseStages.some((value) => value === status)) throw new InvalidCaseFilterError();
  if (flags && flags !== "true" && flags !== "false") throw new InvalidCaseFilterError();

  return {
    ...(urgency ? { urgency: urgency as CaseUrgencyFilter } : {}),
    ...(modality ? { modality: modality as CaseModalityFilter } : {}),
    ...(flags ? { hasSafetyFlags: flags === "true" } : {}),
    ...(status ? { journeyStage: status as CaseStageFilter } : {}),
  };
}

export async function listStaffCases(filters: CaseQueueFilters, actorId: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const cases = await transaction.case.findMany({
      where: {
        deletedAt: null,
        ...(filters.urgency ? { urgency: filters.urgency } : {}),
        ...(filters.modality ? { modalities: { has: filters.modality } } : {}),
        ...(filters.hasSafetyFlags !== undefined ? { hasSafetyFlags: filters.hasSafetyFlags } : {}),
        ...(filters.journeyStage ? { journeyStage: filters.journeyStage } : {}),
      },
      select: {
        id: true,
        journeyStage: true,
        urgency: true,
        modalities: true,
        hasSafetyFlags: true,
        createdAt: true,
        patientProfile: { select: { fullName: true } },
      },
      orderBy: [{ urgency: "asc" }, { createdAt: "desc" }],
      take: 100,
    });

    if (cases.length > 0) {
      await transaction.auditLog.createMany({
        data: cases.map((caseRecord) => ({
          actorId,
          action: "CASE_QUEUE_VIEW",
          entityType: "Case",
          entityId: caseRecord.id,
          metadata: { source: "staff-queue" },
        })),
      });
    }
    return cases;
  });
}

export async function getStaffCase(caseId: string, actorId: string) {
  const prisma = getPrismaClient();
  const caseRecord = await prisma.$transaction(async (transaction) => {
    const record = await transaction.case.findFirst({
      where: { id: caseId, deletedAt: null },
      include: {
        patientProfile: { select: { fullName: true, dateOfBirth: true, sex: true, email: true, phone: true } },
        assessmentRecord: { select: { id: true, ruleVersionId: true, ciphertext: true, iv: true, authTag: true } },
        attachments: {
          where: { deletedAt: null },
          select: { id: true, originalName: true, mimeType: true, byteSize: true, scanStatus: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        },
        imagingRequests: {
          select: {
            id: true, draftedBy: true, status: true, recommendedModality: true, protocol: true, contrastRequired: true,
            urgency: true, referralRequired: true, prepSummaryCiphertext: true, signedBy: true, clinicianName: true,
            clinicianLicenseNumber: true, contentSignature: true, signedAt: true, issueDate: true, validUntil: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!record) return null;

    await transaction.auditLog.create({
      data: {
        actorId,
        action: "CASE_VIEW",
        entityType: "Case",
        entityId: record.id,
        metadata: { source: "staff-case-page" },
      },
    });
    return record;
  });

  if (!caseRecord) return null;
  const encrypted = caseRecord.assessmentRecord;
  const assessment = encrypted
    ? decryptAssessmentPayload<{ input: AssessmentInput; result: AssessmentResult }>({
      ciphertext: Buffer.from(encrypted.ciphertext),
      iv: Buffer.from(encrypted.iv),
      authTag: Buffer.from(encrypted.authTag),
    })
    : null;

  const imagingRequests = caseRecord.imagingRequests.map(({ prepSummaryCiphertext, ...request }) => ({
    ...request,
    preparation: prepSummaryCiphertext ? decryptRecommendationPreparation(prepSummaryCiphertext) : "",
  }));
  return { ...caseRecord, imagingRequests, assessment };
}
