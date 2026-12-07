import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3001",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "corepack pnpm --filter @scanfiti/web dev --port 3001",
    url: "http://127.0.0.1:3001",
    reuseExistingServer: process.env.REUSE_ASSESSMENT_DEV_SERVER === "true",
    timeout: 120_000,
    env: {
      ...process.env,
      DATABASE_URL: "",
      ASSESSMENT_PUBLIC: "true",
      ASSESSMENT_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64"),
      SCANFITI_NEXT_DIST_DIR: ".next-playwright",
    },
  },
});
