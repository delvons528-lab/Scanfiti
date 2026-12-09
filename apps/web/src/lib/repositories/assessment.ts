import { randomUUID } from "node:crypto";

export interface AssessmentRecordWrite {
  ownerAuthId: string | null;
  guestTokenHash: string;
  ruleVersionId: string;
  ciphertext: Uint8Array;
  iv: Uint8Array;
  authTag: Uint8Array;
  consentVersion: string;
  consentAt: Date;
}

export interface AssessmentRecord extends AssessmentRecordWrite {
  id: string;
}

export interface AssessmentRepository {
  save(record: AssessmentRecordWrite): Promise<AssessmentRecord>;
  findByGuestTokenHash(guestTokenHash: string): Promise<AssessmentRecord | null>;
  findById(id: string): Promise<AssessmentRecord | null>;
}

export class MemoryAssessmentRepository implements AssessmentRepository {
  readonly records = new Map<string, AssessmentRecord>();
  private readonly guestTokenIndex = new Map<string, string>();

  async save(record: AssessmentRecordWrite): Promise<AssessmentRecord> {
    const saved = { ...record, id: randomUUID() };
    this.records.set(saved.id, saved);
    this.guestTokenIndex.set(saved.guestTokenHash, saved.id);
    return saved;
  }

  async findByGuestTokenHash(guestTokenHash: string): Promise<AssessmentRecord | null> {
    const id = this.guestTokenIndex.get(guestTokenHash);
    return id ? this.findById(id) : null;
  }

  async findById(id: string): Promise<AssessmentRecord | null> {
    return this.records.get(id) ?? null;
  }
}
