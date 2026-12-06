import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaWaitlistRepository } from "@/lib/repositories/waitlist";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for the PostgreSQL waitlist repository.");
}

const globalForPrisma = globalThis as typeof globalThis & { scanfitiPrisma?: PrismaClient };

const prisma = globalForPrisma.scanfitiPrisma ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

if (process.env.NODE_ENV !== "production") globalForPrisma.scanfitiPrisma = prisma;

export const prismaWaitlistRepository = new PrismaWaitlistRepository(async (entry) => {
  await prisma.waitlistEntry.create({
    data: {
      name: entry.name,
      email: entry.email,
      phone: entry.phone ?? null,
      role: entry.role,
      city: entry.city ?? null,
      consentVersion: entry.consentVersion,
      consentAt: entry.consentAt,
      source: entry.source ?? null,
      utmSource: entry.utmSource ?? null,
      utmMedium: entry.utmMedium ?? null,
      utmCampaign: entry.utmCampaign ?? null,
      utmTerm: entry.utmTerm ?? null,
      utmContent: entry.utmContent ?? null,
    },
  });
});
