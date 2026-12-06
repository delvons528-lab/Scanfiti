import type { WaitlistInput } from "@/lib/validation/waitlist";

export type WaitlistWrite = {
  name: string;
  email: string;
  phone?: string;
  role: WaitlistInput["role"];
  city?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  consentVersion: string;
  consentAt: Date;
};

export type WaitlistInsertResult = "created" | "duplicate";

export interface WaitlistRepository {
  add(entry: WaitlistWrite): Promise<WaitlistInsertResult>;
}

export type WaitlistWriter = (entry: WaitlistWrite) => Promise<void>;

export class PrismaWaitlistRepository implements WaitlistRepository {
  constructor(private readonly writeEntry: WaitlistWriter) {}

  async add(entry: WaitlistWrite): Promise<WaitlistInsertResult> {
    try {
      await this.writeEntry(entry);
      return "created";
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) return "duplicate";
      throw error;
    }
  }
}

export function isUniqueConstraintError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  return error.code === "P2002";
}
