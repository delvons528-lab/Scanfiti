import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { ASSESSMENT_CONSENT_VERSION, type AssessmentInput } from "@scanfiti/shared";
import { issueAssessmentConsentToken } from "@/lib/assessment/consent-token";
import { POST as postAssessment } from "@/app/api/assessments/route";
import { POST as postEmergency } from "@/app/api/assessments/emergency/route";
import { POST as postConsent } from "@/app/api/assessments/consent/route";

afterEach(() => vi.unstubAllEnvs());

describe("assessment API safety gates", () => {
  it("returns unavailable while the assessment flag is off", async () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", "false");
    const request = new NextRequest("http://localhost/api/assessments/emergency", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ coughingBlood: "YES" }),
    });
    const response = await postEmergency(request);
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("stops on an individual emergency answer before the full check is complete", async () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    const request = new NextRequest("http://localhost/api/assessments/emergency", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chestPainWithBreathlessnessOrSweating: "YES" }),
    });
    const response = await postEmergency(request);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: "EMERGENCY",
      message: "Call 999 / 112 or go to the nearest emergency department now.",
      options: [],
    });
  });

  it("does not issue a consent token without an accepted checkbox", async () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    const request = new NextRequest("http://localhost/api/assessments/consent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accepted: false, version: "assessment-consent-2026-12-v1" }),
    });
    const response = await postConsent(request);
    expect(response.status).toBe(400);
    expect(await response.json()).not.toHaveProperty("token");
  });

  it("computes a pregnancy example on the server and persists the result", async () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", "true");
    const assessment: AssessmentInput = {
      emergencyCheck: {
        worstHeadacheOrLossOfConsciousness: "NO", chestPainWithBreathlessnessOrSweating: "NO", coughingBlood: "NO",
        rigidAbdomenOrVomitingBlood: "NO", newLegWeaknessOrBladderBowelChange: "NO", majorTrauma: "NO",
        suddenSevereScrotalPain: "NO", possibleSepsisSigns: "NO",
      },
      profile: { subject: "ME", ageYears: 28, sex: "FEMALE", pregnancy: "YES", guardianConsent: false },
      bodyRegion: { region: "ABDOMEN", subregion: "LOWER_ABDOMEN_RIGHT", side: "RIGHT", view: "FRONT" },
      symptomInterview: {
        onset: "GRADUAL", duration: "ONE_TO_THREE_DAYS", severity: 5, character: ["ACHING"], betterBy: ["REST"],
        worseBy: ["MOVEMENT"], cancerHistory: "NO", chiefComplaint: "Clinician-only note",
      },
      regionFollowUps: {
        headVisionChange: "NOT_ASKED", headSeizure: "NOT_ASKED", spineLegWeakness: "NOT_ASKED", spineNumbness: "NOT_ASKED",
        spineBladderBowelChange: "NOT_ASKED", musculoskeletalCanBearWeight: "NOT_ASKED", musculoskeletalVisibleDeformity: "NOT_ASKED",
      },
      safetyScreen: {
        pacemakerOrIcd: "NO", cochlearImplant: "NO", aneurysmClip: "NO", neurostimulator: "NO", insulinPump: "NO",
        otherImplant: "NO", metalFragmentsOrShrapnel: "NO", kidneyDiseaseOrDialysis: "NO", diabetes: "NO", contrastAllergy: "NO",
        metforminUse: "NO", thyroidDisease: "NO", claustrophobia: "NO", breastfeeding: "NO",
      },
      previousImaging: { hasPreviousImaging: "NO", type: "NOT_APPLICABLE", approxDate: "NOT_APPLICABLE", reportExists: "NOT_APPLICABLE" },
      consent: { accepted: true, version: ASSESSMENT_CONSENT_VERSION },
    };
    const consentToken = issueAssessmentConsentToken().token;
    const request = new NextRequest("http://localhost/api/assessments", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "pregnancy-result-integration-test" },
      body: JSON.stringify({ assessment, consentToken }),
    });
    const response = await postAssessment(request);
    expect(response.status).toBe(201);
    const payload = await response.json() as {
      result: { status: string; options: Array<{ modality: string }>; whyNot: Array<{ modality: string; level: string }> };
    };
    expect(payload.result.status).toBe("CLINICIAN_REVIEW");
    expect(payload.result.options.map((option) => option.modality)).toEqual(["ULTRASOUND"]);
    expect(payload.result.whyNot.some((item) => item.modality === "CT" && item.level === "BLOCK")).toBe(true);
  });
});
