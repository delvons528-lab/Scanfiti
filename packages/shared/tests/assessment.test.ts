import { describe, expect, it } from "vitest";
import {
  ASSESSMENT_CONSENT_VERSION,
  assessmentEngineInputSchema,
  assessmentInputSchema,
  emergencyCheckProgressSchema,
  toAssessmentEngineInput,
  type AssessmentInput,
} from "../src/assessment";

const validInput: AssessmentInput = {
  emergencyCheck: {
    worstHeadacheOrLossOfConsciousness: "NO",
    chestPainWithBreathlessnessOrSweating: "NO",
    coughingBlood: "NO",
    rigidAbdomenOrVomitingBlood: "NO",
    newLegWeaknessOrBladderBowelChange: "NO",
    majorTrauma: "NO",
    suddenSevereScrotalPain: "NO",
    possibleSepsisSigns: "NO",
  },
  profile: { subject: "ME", ageYears: 34, sex: "FEMALE", pregnancy: "NO", guardianConsent: false },
  bodyRegion: { region: "ABDOMEN", subregion: "LOWER_ABDOMEN_RIGHT", side: "RIGHT", view: "FRONT" },
  symptomInterview: {
    onset: "GRADUAL",
    duration: "ONE_TO_THREE_DAYS",
    severity: "NOT_SURE",
    character: ["NOT_SURE"],
    betterBy: ["NOT_SURE"],
    worseBy: ["NOT_SURE"],
    cancerHistory: "NO",
    chiefComplaint: "Private clinician note",
  },
  regionFollowUps: {
    headVisionChange: "NOT_ASKED", headSeizure: "NOT_ASKED", spineLegWeakness: "NOT_ASKED",
    spineNumbness: "NOT_ASKED", spineBladderBowelChange: "NOT_ASKED", musculoskeletalCanBearWeight: "NOT_ASKED",
    musculoskeletalVisibleDeformity: "NOT_ASKED",
  },
  safetyScreen: {
    pacemakerOrIcd: "NO", cochlearImplant: "NO", aneurysmClip: "NO", neurostimulator: "NO", insulinPump: "NO",
    otherImplant: "NO", metalFragmentsOrShrapnel: "NO", kidneyDiseaseOrDialysis: "NO", diabetes: "NO",
    contrastAllergy: "NO", metforminUse: "NO", thyroidDisease: "NO", claustrophobia: "NO", breastfeeding: "NO",
  },
  previousImaging: { hasPreviousImaging: "NO", type: "NOT_APPLICABLE", approxDate: "NOT_APPLICABLE", reportExists: "NOT_APPLICABLE" },
  consent: { accepted: true, version: ASSESSMENT_CONSENT_VERSION },
};

describe("AssessmentInput schema", () => {
  it("accepts structured answers and explicit Not sure values", () => {
    expect(assessmentInputSchema.safeParse(validInput).success).toBe(true);
  });

  it("enforces pregnancy applicability and parent or guardian confirmation", () => {
    expect(assessmentInputSchema.safeParse({ ...validInput, profile: { ...validInput.profile, pregnancy: "NOT_APPLICABLE" } }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...validInput, profile: { ...validInput.profile, sex: "MALE", pregnancy: "NO" } }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...validInput, profile: { ...validInput.profile, ageYears: 12, guardianConsent: false } }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...validInput, profile: { ...validInput.profile, ageYears: 12, guardianConsent: true } }).success).toBe(true);
  });

  it("limits the optional clinician-only note to 500 characters", () => {
    expect(assessmentInputSchema.safeParse({ ...validInput, symptomInterview: { ...validInput.symptomInterview, chiefComplaint: "x".repeat(500) } }).success).toBe(true);
    expect(assessmentInputSchema.safeParse({ ...validInput, symptomInterview: { ...validInput.symptomInterview, chiefComplaint: "x".repeat(501) } }).success).toBe(false);
  });

  it("rejects free text or unknown fields from the engine input", () => {
    const engineInput = toAssessmentEngineInput(validInput);
    expect(engineInput.symptomInterview).not.toHaveProperty("chiefComplaint");
    expect(assessmentEngineInputSchema.safeParse(engineInput).success).toBe(true);
    expect(assessmentEngineInputSchema.safeParse({ ...engineInput, symptomInterview: { ...engineInput.symptomInterview, chiefComplaint: "private" } }).success).toBe(false);
  });

  it("checks exclusivity for Not sure and Nothing noticed", () => {
    expect(assessmentInputSchema.safeParse({ ...validInput, symptomInterview: { ...validInput.symptomInterview, character: ["SHARP", "NOT_SURE"] } }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...validInput, symptomInterview: { ...validInput.symptomInterview, betterBy: ["REST", "NONE"] } }).success).toBe(false);
    expect(assessmentInputSchema.safeParse({ ...validInput, symptomInterview: { ...validInput.symptomInterview, worseBy: ["NONE"] } }).success).toBe(true);
  });

  it("allows partial emergency answers for immediate red-flag checks", () => {
    expect(emergencyCheckProgressSchema.safeParse({ chestPainWithBreathlessnessOrSweating: "YES" }).success).toBe(true);
    expect(emergencyCheckProgressSchema.safeParse({ unknownFlag: "YES" }).success).toBe(false);
  });
});
