import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const consultationProducts = [
  {
    code: "TRIAGE_FREE",
    name: "Triage guidance",
    description: "Free triage guidance.",
    durationMinutes: null,
    priceMinor: 0,
  },
  {
    code: "QUICK_REVIEW",
    name: "Written radiographer review",
    description: "Async written review; response time to be confirmed.",
    durationMinutes: null,
    priceMinor: null,
  },
  {
    code: "VIDEO_15",
    name: "Video consult, 15 min",
    description: "Video consultation.",
    durationMinutes: 15,
    priceMinor: null,
  },
  {
    code: "VIDEO_30",
    name: "Video consult, 30 min",
    description: "Video consultation.",
    durationMinutes: 30,
    priceMinor: null,
  },
  {
    code: "SECOND_OPINION",
    name: "Second-opinion image review",
    description: "Image upload required.",
    durationMinutes: null,
    priceMinor: null,
  },
] as const;

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL
    ?? "postgresql://scanfiti:scanfiti@localhost:5432/scanfiti?schema=public";
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    for (const product of consultationProducts) {
      const { priceMinor, ...productConfig } = product;
      await prisma.consultationProduct.upsert({
        where: { code: product.code },
        create: {
          ...productConfig,
          priceMinor,
          currency: "KES",
          active: true,
        },
        update: {
          ...productConfig,
          ...(product.code === "TRIAGE_FREE" ? { priceMinor: 0 } : {}),
          currency: "KES",
          active: true,
        },
      });
    }

    await prisma.triageRuleSet.upsert({
      where: { version: "0.1" },
      create: { version: "0.1", rules: [], active: false },
      update: {},
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  process.stderr.write("Database seed failed. Check the database connection and schema.\n");
  process.exitCode = 1;
});
