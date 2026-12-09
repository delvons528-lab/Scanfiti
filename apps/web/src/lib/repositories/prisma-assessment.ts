import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@scanfiti/database/client";
import { type AssessmentRecordWrite, type AssessmentRepository } from "./assessment";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for assessment persistence.");

const globalForPrisma = globalThis as typeof globalThis & { scanfitiAssessmentPrisma?: PrismaClient };
const prisma = globalForPrisma.scanfitiAssessmentPrisma ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});
if (process.env.NODE_ENV !== "production") globalForPrisma.scanfitiAssessmentPrisma = prisma;

export const prismaAssessmentRepository: AssessmentRepository = {
  async save(record: AssessmentRecordWrite) {
    const saved = await prisma.assessmentRecord.create({ data: {
      ...record,
      ciphertext: Uint8Array.from(record.ciphertext),
      iv: Uint8Array.from(record.iv),
      authTag: Uint8Array.from(record.authTag),
    } });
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
};
