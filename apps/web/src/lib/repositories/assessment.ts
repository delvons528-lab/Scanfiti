import { randomUUID } from "node:crypto";
import type { AssessmentResult } from "@scanfiti/triage-engine";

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

export interface AssessmentCaseSummary {
  journeyStage: "TRIAGED" | "EMERGENCY_REDIRECTED" | "NO_SAFE_SUGGESTION";
  urgency: "EMERGENCY" | "REVIEW" | "ROUTINE";
  modalities: AssessmentResult["options"][number]["modality"][];
  hasSafetyFlags: boolean;
}

export interface AssessmentRepository {
  save(record: AssessmentRecordWrite, caseSummary: AssessmentCaseSummary): Promise<AssessmentRecord>;
  findByGuestTokenHash(guestTokenHash: string): Promise<AssessmentRecord | null>;
  findById(id: string): Promise<AssessmentRecord | null>;
  recordView(id: string, actorId: string | null): Promise<boolean>;
}

export class MemoryAssessmentRepository implements AssessmentRepository {
  readonly records = new Map<string, AssessmentRecord>();
  readonly cases = new Map<string, AssessmentCaseSummary & { id: string; assessmentRecordId: string }>();
  private readonly guestTokenIndex = new Map<string, string>();

  async save(record: AssessmentRecordWrite, caseSummary: AssessmentCaseSummary): Promise<AssessmentRecord> {
    const saved = { ...record, id: randomUUID() };
    this.records.set(saved.id, saved);
    this.guestTokenIndex.set(saved.guestTokenHash, saved.id);
    this.cases.set(saved.id, { ...caseSummary, id: randomUUID(), assessmentRecordId: saved.id });
    return saved;
  }

  async findByGuestTokenHash(guestTokenHash: string): Promise<AssessmentRecord | null> {
    const id = this.guestTokenIndex.get(guestTokenHash);
    return id ? this.findById(id) : null;
  }

  async findById(id: string): Promise<AssessmentRecord | null> {
    return this.records.get(id) ?? null;
  }

  async recordView(): Promise<boolean> {
    return false;
  }
}
