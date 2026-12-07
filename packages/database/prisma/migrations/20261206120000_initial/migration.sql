-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "WaitlistRole" AS ENUM ('PATIENT', 'RADIOGRAPHER_RADIOLOGIST', 'DIAGNOSTIC_CENTER', 'OTHER');

-- CreateEnum
CREATE TYPE "PatientSex" AS ENUM ('FEMALE', 'MALE', 'INTERSEX', 'UNDISCLOSED');

-- CreateEnum
CREATE TYPE "PreferredLanguage" AS ENUM ('EN', 'SW');

-- CreateEnum
CREATE TYPE "DependantRelationship" AS ENUM ('CHILD', 'PARENT', 'OTHER');

-- CreateEnum
CREATE TYPE "JourneyStage" AS ENUM ('IDENTIFIED', 'COMPLAINT_CAPTURED', 'SAFETY_SCREENED', 'TRIAGED', 'CONSULT_BOOKED', 'CONSULT_COMPLETED', 'IMAGING_REQUEST_ISSUED', 'PREP_SENT', 'SCAN_ATTENDED', 'REPORT_RECEIVED', 'FOLLOW_UP_DONE', 'EMERGENCY_REDIRECTED', 'NO_SAFE_SUGGESTION', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ConsultationProductCode" AS ENUM ('TRIAGE_FREE', 'QUICK_REVIEW', 'VIDEO_15', 'VIDEO_30', 'SECOND_OPINION');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'ISSUED', 'VOID');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED', 'PARTIALLY_REFUNDED', 'FAILED');

-- CreateEnum
CREATE TYPE "RefundRequestStatus" AS ENUM ('REQUESTED', 'APPROVED', 'DENIED', 'PROCESSED');

-- CreateEnum
CREATE TYPE "ImagingRequestStatus" AS ENUM ('DRAFT', 'SIGNED', 'VOID');

-- CreateEnum
CREATE TYPE "Modality" AS ENUM ('XRAY', 'ULTRASOUND', 'CT', 'MRI');

-- CreateEnum
CREATE TYPE "MessageSenderType" AS ENUM ('PATIENT', 'CARE_TEAM');

-- CreateEnum
CREATE TYPE "AttachmentScanStatus" AS ENUM ('PENDING', 'CLEAN', 'REJECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "FeedbackContext" AS ENUM ('CONSULT', 'SCAN');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('SMS', 'EMAIL', 'WHATSAPP');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateEnum
CREATE TYPE "DataRequestType" AS ENUM ('EXPORT', 'DELETE');

-- CreateEnum
CREATE TYPE "DataRequestStatus" AS ENUM ('REQUESTED', 'IN_REVIEW', 'APPROVED', 'DENIED', 'COMPLETED');

-- CreateTable
CREATE TABLE "waitlist_entries" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "phone" VARCHAR(16),
    "role" "WaitlistRole" NOT NULL,
    "city" VARCHAR(100),
    "consentVersion" VARCHAR(32) NOT NULL,
    "consentAt" TIMESTAMPTZ(3) NOT NULL,
    "source" VARCHAR(100),
    "utmSource" VARCHAR(100),
    "utmMedium" VARCHAR(100),
    "utmCampaign" VARCHAR(100),
    "utmTerm" VARCHAR(100),
    "utmContent" VARCHAR(100),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_profiles" (
    "id" UUID NOT NULL,
    "fullName" VARCHAR(160) NOT NULL,
    "dateOfBirth" DATE NOT NULL,
    "sex" "PatientSex" NOT NULL,
    "nationalIdCiphertext" BYTEA,
    "preferredLanguage" "PreferredLanguage" NOT NULL DEFAULT 'EN',
    "county" VARCHAR(100),
    "city" VARCHAR(100),
    "phone" VARCHAR(16),
    "phoneVerifiedAt" TIMESTAMPTZ(3),
    "email" VARCHAR(254),
    "deletedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "patient_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependants" (
    "id" UUID NOT NULL,
    "guardianProfileId" UUID NOT NULL,
    "dependantProfileId" UUID NOT NULL,
    "relationship" "DependantRelationship" NOT NULL,
    "guardianConsentAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cases" (
    "id" UUID NOT NULL,
    "patientProfileId" UUID NOT NULL,
    "journeyStage" "JourneyStage" NOT NULL DEFAULT 'IDENTIFIED',
    "structuredAssessment" JSONB,
    "clinicalFreeTextCiphertext" BYTEA,
    "deletedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultation_products" (
    "id" UUID NOT NULL,
    "code" "ConsultationProductCode" NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(500) NOT NULL,
    "durationMinutes" INTEGER,
    "priceMinor" INTEGER,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'KES',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "platformFeeBps" INTEGER,
    "clinicianShareBps" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "consultation_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_sequences" (
    "year" INTEGER NOT NULL,
    "nextValue" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "invoice_sequences_pkey" PRIMARY KEY ("year")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "invoiceNumber" VARCHAR(32) NOT NULL,
    "year" INTEGER NOT NULL,
    "sequence" INTEGER NOT NULL,
    "patientProfileId" UUID NOT NULL,
    "caseId" UUID,
    "consultationProductId" UUID NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'KES',
    "status" "InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "pdfObjectKey" VARCHAR(500),
    "issuedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refund_policies" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "cancellationWindowHours" INTEGER,
    "clinicianCancellationFullRefund" BOOLEAN NOT NULL DEFAULT true,
    "clinicianNoShowFullRefund" BOOLEAN NOT NULL DEFAULT true,
    "noRefundAfterConsultStarts" BOOLEAN NOT NULL DEFAULT true,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "refund_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refund_requests" (
    "id" UUID NOT NULL,
    "invoiceId" UUID NOT NULL,
    "status" "RefundRequestStatus" NOT NULL DEFAULT 'REQUESTED',
    "reasonCiphertext" BYTEA,
    "requestedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMPTZ(3),
    "processedAt" TIMESTAMPTZ(3),

    CONSTRAINT "refund_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coupons" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "percentOff" INTEGER,
    "amountOffMinor" INTEGER,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'KES',
    "validFrom" TIMESTAMPTZ(3) NOT NULL,
    "validTo" TIMESTAMPTZ(3) NOT NULL,
    "maxRedemptions" INTEGER,
    "perUserLimit" INTEGER,
    "applicableProducts" "ConsultationProductCode"[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coupon_redemptions" (
    "id" UUID NOT NULL,
    "couponId" UUID NOT NULL,
    "invoiceId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "redeemedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coupon_redemptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "senderType" "MessageSenderType" NOT NULL,
    "senderId" UUID NOT NULL,
    "bodyCiphertext" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attachments" (
    "id" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "messageId" UUID,
    "uploadedBy" UUID,
    "objectKey" VARCHAR(500) NOT NULL,
    "originalName" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "byteSize" INTEGER NOT NULL,
    "scanStatus" "AttachmentScanStatus" NOT NULL DEFAULT 'PENDING',
    "scannedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "imaging_requests" (
    "id" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "status" "ImagingRequestStatus" NOT NULL DEFAULT 'DRAFT',
    "signedBy" UUID,
    "clinicianLicenseNumber" VARCHAR(100),
    "signedAt" TIMESTAMPTZ(3),
    "verificationToken" VARCHAR(128) NOT NULL,
    "recommendedModality" "Modality",
    "protocol" VARCHAR(500),
    "contrastRequired" BOOLEAN,
    "safetyFlags" JSONB,
    "prepSummaryCiphertext" BYTEA,
    "issueDate" DATE,
    "validUntil" DATE,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "imaging_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "check_ins" (
    "id" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "code" VARCHAR(16) NOT NULL,
    "usedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "check_ins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback" (
    "id" UUID NOT NULL,
    "patientProfileId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "context" "FeedbackContext" NOT NULL,
    "rating" INTEGER NOT NULL,
    "commentCiphertext" BYTEA,
    "moderatedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_logs" (
    "id" UUID NOT NULL,
    "eventType" VARCHAR(100) NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "providerMessageId" VARCHAR(255),
    "scheduledAt" TIMESTAMPTZ(3),
    "sentAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_requests" (
    "id" UUID NOT NULL,
    "patientProfileId" UUID NOT NULL,
    "type" "DataRequestType" NOT NULL,
    "status" "DataRequestStatus" NOT NULL DEFAULT 'REQUESTED',
    "reviewedBy" UUID,
    "reviewedAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "data_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consent_records" (
    "id" UUID NOT NULL,
    "patientProfileId" UUID NOT NULL,
    "consentType" VARCHAR(80) NOT NULL,
    "policyVersion" VARCHAR(80) NOT NULL,
    "grantedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMPTZ(3),

    CONSTRAINT "consent_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actorId" UUID,
    "action" VARCHAR(100) NOT NULL,
    "entityType" VARCHAR(100) NOT NULL,
    "entityId" UUID NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "triage_rule_sets" (
    "id" UUID NOT NULL,
    "version" VARCHAR(32) NOT NULL,
    "rules" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "triage_rule_sets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assessment_records" (
    "id" UUID NOT NULL,
    "guestTokenHash" CHAR(64) NOT NULL,
    "ruleVersionId" VARCHAR(32) NOT NULL,
    "ciphertext" BYTEA NOT NULL,
    "iv" BYTEA NOT NULL,
    "authTag" BYTEA NOT NULL,
    "consentVersion" VARCHAR(80) NOT NULL,
    "consentAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assessment_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_entries_email_key" ON "waitlist_entries"("email");

-- CreateIndex
CREATE INDEX "waitlist_entries_createdAt_idx" ON "waitlist_entries"("createdAt");

-- CreateIndex
CREATE INDEX "patient_profiles_phone_idx" ON "patient_profiles"("phone");

-- CreateIndex
CREATE INDEX "dependants_dependantProfileId_idx" ON "dependants"("dependantProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "dependants_guardianProfileId_dependantProfileId_key" ON "dependants"("guardianProfileId", "dependantProfileId");

-- CreateIndex
CREATE INDEX "cases_patientProfileId_createdAt_idx" ON "cases"("patientProfileId", "createdAt");

-- CreateIndex
CREATE INDEX "cases_journeyStage_idx" ON "cases"("journeyStage");

-- CreateIndex
CREATE UNIQUE INDEX "consultation_products_code_key" ON "consultation_products"("code");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoiceNumber_key" ON "invoices"("invoiceNumber");

-- CreateIndex
CREATE INDEX "invoices_patientProfileId_createdAt_idx" ON "invoices"("patientProfileId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_year_sequence_key" ON "invoices"("year", "sequence");

-- CreateIndex
CREATE INDEX "refund_requests_status_requestedAt_idx" ON "refund_requests"("status", "requestedAt");

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE INDEX "coupons_validFrom_validTo_active_idx" ON "coupons"("validFrom", "validTo", "active");

-- CreateIndex
CREATE INDEX "coupon_redemptions_couponId_userId_idx" ON "coupon_redemptions"("couponId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "coupon_redemptions_couponId_invoiceId_key" ON "coupon_redemptions"("couponId", "invoiceId");

-- CreateIndex
CREATE INDEX "messages_caseId_createdAt_idx" ON "messages"("caseId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "attachments_objectKey_key" ON "attachments"("objectKey");

-- CreateIndex
CREATE INDEX "attachments_caseId_createdAt_idx" ON "attachments"("caseId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "imaging_requests_verificationToken_key" ON "imaging_requests"("verificationToken");

-- CreateIndex
CREATE INDEX "imaging_requests_caseId_createdAt_idx" ON "imaging_requests"("caseId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "check_ins_code_key" ON "check_ins"("code");

-- CreateIndex
CREATE INDEX "check_ins_caseId_idx" ON "check_ins"("caseId");

-- CreateIndex
CREATE INDEX "feedback_caseId_context_idx" ON "feedback"("caseId", "context");

-- CreateIndex
CREATE INDEX "notification_logs_status_scheduledAt_idx" ON "notification_logs"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "data_requests_status_createdAt_idx" ON "data_requests"("status", "createdAt");

-- CreateIndex
CREATE INDEX "consent_records_patientProfileId_grantedAt_idx" ON "consent_records"("patientProfileId", "grantedAt");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_occurredAt_idx" ON "audit_logs"("entityType", "entityId", "occurredAt");

-- CreateIndex
CREATE INDEX "audit_logs_actorId_occurredAt_idx" ON "audit_logs"("actorId", "occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "triage_rule_sets_version_key" ON "triage_rule_sets"("version");

-- CreateIndex
CREATE UNIQUE INDEX "assessment_records_guestTokenHash_key" ON "assessment_records"("guestTokenHash");

-- CreateIndex
CREATE INDEX "assessment_records_createdAt_idx" ON "assessment_records"("createdAt");

-- AddForeignKey
ALTER TABLE "dependants" ADD CONSTRAINT "dependants_guardianProfileId_fkey" FOREIGN KEY ("guardianProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependants" ADD CONSTRAINT "dependants_dependantProfileId_fkey" FOREIGN KEY ("dependantProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cases" ADD CONSTRAINT "cases_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_consultationProductId_fkey" FOREIGN KEY ("consultationProductId") REFERENCES "consultation_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refund_requests" ADD CONSTRAINT "refund_requests_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "messages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "imaging_requests" ADD CONSTRAINT "imaging_requests_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_requests" ADD CONSTRAINT "data_requests_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
