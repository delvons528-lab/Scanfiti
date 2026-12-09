import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@scanfiti/database/client";

const globalForPrisma = globalThis as typeof globalThis & { scanfitiPrisma?: PrismaClient };

export function getPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required for database access.");

  globalForPrisma.scanfitiPrisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  return globalForPrisma.scanfitiPrisma;
}
