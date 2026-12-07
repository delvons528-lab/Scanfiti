import { config as loadEnv } from "dotenv";
import { fileURLToPath } from "node:url";
import { defineConfig } from "prisma/config";

loadEnv({ path: fileURLToPath(new URL("apps/web/.env", import.meta.url)) });

export default defineConfig({
  schema: fileURLToPath(new URL("packages/database/prisma/schema.prisma", import.meta.url)),
  migrations: {
    path: fileURLToPath(new URL("packages/database/prisma/migrations", import.meta.url)),
    seed: "corepack pnpm --filter @scanfiti/database exec tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://scanfiti:scanfiti@localhost:5432/scanfiti?schema=public",
  },
});
