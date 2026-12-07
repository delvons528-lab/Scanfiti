import type { AssessmentRepository } from "@/lib/repositories/assessment";
import { MemoryAssessmentRepository } from "@/lib/repositories/assessment";

const globalForAssessment = globalThis as typeof globalThis & {
  scanfitiMemoryAssessment?: MemoryAssessmentRepository;
};

export async function getAssessmentRepository(): Promise<AssessmentRepository> {
  if (process.env.DATABASE_URL) {
    const { prismaAssessmentRepository } = await import("@/lib/repositories/prisma-assessment");
    return prismaAssessmentRepository;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Assessment storage is not configured.");
  }
  globalForAssessment.scanfitiMemoryAssessment ??= new MemoryAssessmentRepository();
  return globalForAssessment.scanfitiMemoryAssessment;
}
