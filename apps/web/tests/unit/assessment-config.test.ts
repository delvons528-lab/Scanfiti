import { afterEach, describe, expect, it, vi } from "vitest";
import { isAssessmentPublic } from "@/lib/assessment/config";

afterEach(() => vi.unstubAllEnvs());

describe("assessment public access", () => {
  it("stays closed in production even when explicitly enabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    expect(isAssessmentPublic()).toBe(false);
  });

  it("allows an explicit local preview", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    expect(isAssessmentPublic()).toBe(true);
  });
});
