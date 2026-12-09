ALTER TABLE "assessment_records"
ADD COLUMN "ownerAuthId" VARCHAR(128);

CREATE INDEX "assessment_records_ownerAuthId_idx"
ON "assessment_records"("ownerAuthId");
