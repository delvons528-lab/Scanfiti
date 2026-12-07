export interface AssessmentRecordWrite {
  guestTokenHash: string;
  ruleVersionId: string;
  ciphertext: Uint8Array;
  iv: Uint8Array;
  authTag: Uint8Array;
  consentVersion: string;
  consentAt: Date;
}

export interface AssessmentRepository {
  save(record: AssessmentRecordWrite): Promise<void>;
}

export class MemoryAssessmentRepository implements AssessmentRepository {
  readonly records = new Map<string, AssessmentRecordWrite>();

  async save(record: AssessmentRecordWrite): Promise<void> {
    this.records.set(record.guestTokenHash, record);
  }
}
