import type { WaitlistRepository } from "@/lib/repositories/waitlist";
import { MemoryWaitlistRepository } from "@/lib/repositories/memory-waitlist";

const globalForWaitlist = globalThis as typeof globalThis & { scanfitiMemoryWaitlist?: MemoryWaitlistRepository };

export async function getWaitlistRepository(): Promise<WaitlistRepository> {
  if (process.env.DATABASE_URL) {
    const { prismaWaitlistRepository } = await import("@/lib/repositories/prisma-waitlist");
    return prismaWaitlistRepository;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Waitlist storage is not configured.");
  }
  globalForWaitlist.scanfitiMemoryWaitlist ??= new MemoryWaitlistRepository();
  return globalForWaitlist.scanfitiMemoryWaitlist;
}
