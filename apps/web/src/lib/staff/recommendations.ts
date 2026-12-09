import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Modality } from "@scanfiti/database/client";
import { getPrismaClient } from "@/lib/prisma";
import { decryptAssessmentPayload, encryptAssessmentPayload } from "@/lib/assessment/encryption";

export type RecommendationUrgency = "EMERGENCY" | "REVIEW" | "ROUTINE";
export interface RecommendationInput {
  modality: Modality;
  protocol: string;
  contrastRequired: boolean;
  urgency: RecommendationUrgency;
  preparation: string;
  referralRequired: boolean;
}

export class RecommendationWorkflowError extends Error {
  constructor(readonly status: 400 | 404 | 409, message: string) {
    super(message);
    this.name = "RecommendationWorkflowError";
  }
}

function packEncryptedText(value: string): Uint8Array<ArrayBuffer> {
  const encrypted = encryptAssessmentPayload({ value });
  const packed = Buffer.concat([encrypted.iv, encrypted.authTag, encrypted.ciphertext]);
  const output = new Uint8Array(packed.byteLength);
  output.set(packed);
  return output;
}

export function decryptRecommendationPreparation(value: Uint8Array): string {
  const packed = Buffer.from(value);
  if (packed.length < 29) throw new Error("Invalid encrypted recommendation preparation data.");
  return decryptAssessmentPayload<{ value: string }>({
    iv: packed.subarray(0, 12),
    authTag: packed.subarray(12, 28),
    ciphertext: packed.subarray(28),
  }).value;
}

function getSigningKey(): Buffer {
  const encoded = process.env.RECOMMENDATION_SIGNING_KEY;
  if (!encoded) throw new Error("Recommendation signing is not configured.");
  const key = Buffer.from(encoded, "base64");
  if (key.length < 32) throw new Error("RECOMMENDATION_SIGNING_KEY must contain at least 32 random bytes encoded as base64.");
  return key;
}

interface SignableRecommendation {
  requestId: string;
  caseId: string;
  modality: Modality;
  protocol: string;
  contrastRequired: boolean;
  urgency: RecommendationUrgency;
  preparation: string;
  referralRequired: boolean;
  clinicianName: string;
  clinicianLicenseNumber: string;
  signedBy: string;
  signedAt: string;
}

function canonicalRecommendation(value: SignableRecommendation): string {
  return JSON.stringify({
    requestId: value.requestId,
    caseId: value.caseId,
    modality: value.modality,
    protocol: value.protocol,
    contrastRequired: value.contrastRequired,
    urgency: value.urgency,
    preparation: value.preparation,
    referralRequired: value.referralRequired,
    clinicianName: value.clinicianName,
    clinicianLicenseNumber: value.clinicianLicenseNumber,
    signedBy: value.signedBy,
    signedAt: value.signedAt,
  });
}

function signatureFor(value: SignableRecommendation): string {
  return createHmac("sha256", getSigningKey()).update(canonicalRecommendation(value)).digest("hex");
}

export async function createRecommendationDraft(caseId: string, input: RecommendationInput, actorId: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const caseRecord = await transaction.case.findFirst({ where: { id: caseId, deletedAt: null }, select: { id: true } });
    if (!caseRecord) throw new RecommendationWorkflowError(404, "Case not found.");
    const request = await transaction.imagingRequest.create({
      data: {
        caseId,
        status: "DRAFT",
        draftedBy: actorId,
        verificationToken: randomBytes(32).toString("hex"),
        recommendedModality: input.modality,
        protocol: input.protocol,
        contrastRequired: input.contrastRequired,
        urgency: input.urgency,
        referralRequired: input.referralRequired,
        prepSummaryCiphertext: packEncryptedText(input.preparation),
      },
      select: { id: true, status: true, recommendedModality: true, protocol: true, contrastRequired: true, urgency: true, referralRequired: true, draftedBy: true, createdAt: true },
    });
    await transaction.auditLog.create({ data: { actorId, action: "IMAGING_REQUEST_DRAFT_CREATE", entityType: "ImagingRequest", entityId: request.id, metadata: { caseId } } });
    return request;
  });
}

export async function updateRecommendationDraft(id: string, input: RecommendationInput, actorId: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.imagingRequest.findUnique({ where: { id }, select: { id: true, caseId: true, status: true } });
    if (!existing) throw new RecommendationWorkflowError(404, "Recommendation not found.");
    if (existing.status !== "DRAFT") throw new RecommendationWorkflowError(409, "Signed recommendations cannot be changed.");
    const request = await transaction.imagingRequest.update({
      where: { id },
      data: {
        recommendedModality: input.modality,
        protocol: input.protocol,
        contrastRequired: input.contrastRequired,
        urgency: input.urgency,
        referralRequired: input.referralRequired,
        prepSummaryCiphertext: packEncryptedText(input.preparation),
      },
      select: { id: true, status: true, recommendedModality: true, protocol: true, contrastRequired: true, urgency: true, referralRequired: true, draftedBy: true, updatedAt: true },
    });
    await transaction.auditLog.create({ data: { actorId, action: "IMAGING_REQUEST_DRAFT_EDIT", entityType: "ImagingRequest", entityId: request.id, metadata: { caseId: existing.caseId } } });
    return request;
  });
}

export async function signRecommendation(id: string, clinician: { name: string; licenseNumber: string }, actorId: string) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const draft = await transaction.imagingRequest.findUnique({ where: { id } });
    if (!draft) throw new RecommendationWorkflowError(404, "Recommendation not found.");
    if (draft.status !== "DRAFT" || !draft.recommendedModality || !draft.protocol || draft.contrastRequired === null || !draft.prepSummaryCiphertext) {
      throw new RecommendationWorkflowError(409, "Only a complete draft can be signed.");
    }
    const signedAt = new Date();
    const signable: SignableRecommendation = {
      requestId: draft.id,
      caseId: draft.caseId,
      modality: draft.recommendedModality,
      protocol: draft.protocol,
      contrastRequired: draft.contrastRequired,
      urgency: draft.urgency,
      preparation: decryptRecommendationPreparation(draft.prepSummaryCiphertext),
      referralRequired: draft.referralRequired,
      clinicianName: clinician.name,
      clinicianLicenseNumber: clinician.licenseNumber,
      signedBy: actorId,
      signedAt: signedAt.toISOString(),
    };
    const contentSignature = signatureFor(signable);
    const request = await transaction.imagingRequest.update({
      where: { id },
      data: {
        status: "SIGNED",
        signedBy: actorId,
        clinicianName: clinician.name,
        clinicianLicenseNumber: clinician.licenseNumber,
        signedAt,
        issueDate: new Date(Date.UTC(signedAt.getUTCFullYear(), signedAt.getUTCMonth(), signedAt.getUTCDate())),
        contentSignature,
      },
      select: { id: true, caseId: true, status: true, recommendedModality: true, protocol: true, contrastRequired: true, urgency: true, referralRequired: true, signedBy: true, clinicianName: true, clinicianLicenseNumber: true, signedAt: true, contentSignature: true },
    });
    await transaction.auditLog.create({ data: { actorId, action: "IMAGING_REQUEST_SIGN", entityType: "ImagingRequest", entityId: request.id, metadata: { caseId: request.caseId } } });
    return request;
  });
}

export async function getPatientRecommendation(accessId: string, ownerAuthId: string | null) {
  const prisma = getPrismaClient();
  const guestTokenHash = createHash("sha256").update(accessId).digest("hex");
  let assessmentRecordId: string | null = (await prisma.assessmentRecord.findUnique({ where: { guestTokenHash }, select: { id: true } }))?.id ?? null;
  if (!assessmentRecordId && ownerAuthId && /^[0-9a-f-]{36}$/i.test(accessId)) {
    assessmentRecordId = (await prisma.assessmentRecord.findFirst({ where: { id: accessId, ownerAuthId }, select: { id: true } }))?.id ?? null;
  }
  if (!assessmentRecordId) return null;

  return prisma.$transaction(async (transaction) => {
    const caseRecord = await transaction.case.findFirst({
      where: { assessmentRecordId, deletedAt: null },
      select: {
        id: true,
        imagingRequests: {
          where: { status: "SIGNED" }, orderBy: { signedAt: "desc" }, take: 1,
          select: {
            id: true, caseId: true, status: true, recommendedModality: true, protocol: true, contrastRequired: true,
            urgency: true, referralRequired: true, prepSummaryCiphertext: true, signedBy: true, clinicianName: true,
            clinicianLicenseNumber: true, signedAt: true, contentSignature: true, verificationToken: true,
          },
        },
      },
    });
    const recommendation = caseRecord?.imagingRequests[0];
    if (!caseRecord || !recommendation) return null;
    await transaction.auditLog.create({ data: { actorId: ownerAuthId, action: "IMAGING_REQUEST_EXPORT", entityType: "ImagingRequest", entityId: recommendation.id, metadata: { format: "pdf", source: "patient-result" } } });
    if (!recommendation.prepSummaryCiphertext || !recommendation.recommendedModality || !recommendation.protocol || recommendation.contrastRequired === null || !recommendation.signedAt || !recommendation.signedBy || !recommendation.clinicianName || !recommendation.clinicianLicenseNumber || !recommendation.contentSignature) {
      throw new Error("Signed recommendation is incomplete.");
    }
    const preparation = decryptRecommendationPreparation(recommendation.prepSummaryCiphertext);
    const signable: SignableRecommendation = {
      requestId: recommendation.id,
      caseId: recommendation.caseId,
      modality: recommendation.recommendedModality,
      protocol: recommendation.protocol,
      contrastRequired: recommendation.contrastRequired,
      urgency: recommendation.urgency,
      preparation,
      referralRequired: recommendation.referralRequired,
      clinicianName: recommendation.clinicianName,
      clinicianLicenseNumber: recommendation.clinicianLicenseNumber,
      signedBy: recommendation.signedBy,
      signedAt: recommendation.signedAt.toISOString(),
    };
    const expected = Buffer.from(signatureFor(signable), "hex");
    const received = Buffer.from(recommendation.contentSignature, "hex");
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) throw new Error("Recommendation signature verification failed.");
    return { ...recommendation, preparation };
  });
}
