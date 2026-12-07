import { afterEach, describe, expect, it, vi } from "vitest";
import { createAppLogger, sensitiveLogPaths } from "@/lib/logger";
import { encryptAssessmentPayload, decryptAssessmentPayload, getAssessmentEncryptionKey } from "@/lib/assessment/encryption";
import { issueAssessmentConsentToken, verifyAssessmentConsentToken } from "@/lib/assessment/consent-token";
import { isAssessmentPublic } from "@/lib/assessment/config";

afterEach(() => vi.unstubAllEnvs());

describe("assessment privacy controls", () => {
  it("keeps the public feature flag closed unless the exact value is true", () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", "false");
    expect(isAssessmentPublic()).toBe(false);
    vi.stubEnv("ASSESSMENT_PUBLIC", "1");
    expect(isAssessmentPublic()).toBe(false);
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    expect(isAssessmentPublic()).toBe(true);
  });

  it("redacts health answers from Pino output", () => {
    let output = "";
    const logger = createAppLogger({ write(chunk) { output += chunk; } });
    logger.error({
      body: { symptomInterview: { chiefComplaint: "SENSITIVE-COMPLAINT-71" }, safetyScreen: { pacemakerOrIcd: "YES" } },
      assessment: { profile: { ageYears: 9 }, ruleTrace: [{ detail: "SENSITIVE-RULE-72" }] },
      input: "SENSITIVE-INPUT-73",
      event: "assessment_failed",
    }, "Assessment request failed.");

    expect(output).toContain("assessment_failed");
    expect(output).not.toContain("SENSITIVE-COMPLAINT-71");
    expect(output).not.toContain("SENSITIVE-RULE-72");
    expect(output).not.toContain("SENSITIVE-INPUT-73");
    expect(output).not.toContain("pacemakerOrIcd");
    expect(sensitiveLogPaths).toContain("body");
    expect(sensitiveLogPaths).toContain("ruleTrace");
  });

  it("encrypts stored payloads with authenticated encryption", () => {
    const key = getAssessmentEncryptionKey();
    const original = { profile: { ageYears: 17 }, note: "private" };
    const encrypted = encryptAssessmentPayload(original, key);
    expect(encrypted.ciphertext.toString("utf8")).not.toContain("private");
    expect(decryptAssessmentPayload<typeof original>(encrypted, key)).toEqual(original);
    expect(() => decryptAssessmentPayload(encrypted, Buffer.alloc(32, 1))).toThrow();
  });

  it("issues and verifies signed consent with a server timestamp", () => {
    const now = new Date("2026-12-06T08:30:00.000Z");
    const issued = issueAssessmentConsentToken(now);
    expect(issued.grantedAt).toBe(now.toISOString());
    expect(verifyAssessmentConsentToken(issued.token)?.toISOString()).toBe(now.toISOString());
    expect(verifyAssessmentConsentToken(issued.token + "x")).toBeNull();
    expect(verifyAssessmentConsentToken("not-a-token")).toBeNull();
  });
});
