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
  async save(record: AssessmentRecordWrite): Promise<void> {
    await prisma.assessmentRecord.create({ data: {
      ...record,
      ciphertext: Uint8Array.from(record.ciphertext),
      iv: Uint8Array.from(record.iv),
      authTag: Uint8Array.from(record.authTag),
    } });
  },
};
