import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const workspaceRoot = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig({
  plugins: [react()],
  root: workspaceRoot,
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: [fileURLToPath(new URL("./tests/setup.ts", import.meta.url))],
    include: [
      "apps/web/tests/unit/**/*.test.ts",
      "apps/web/tests/unit/**/*.test.tsx",
      "packages/shared/tests/**/*.test.ts",
      "packages/triage-engine/tests/**/*.test.ts",
      "packages/dicom/tests/**/*.test.ts",
    ],
    coverage: {
      provider: "v8",
      include: ["packages/triage-engine/src/**/*.ts"],
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
    restoreMocks: true,
  },
});
