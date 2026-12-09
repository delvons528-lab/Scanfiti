import { describe, expect, it } from "vitest";
import {
  answerIsNotSure,
  canContinueFromStep,
  createAssessmentInput,
  createInitialAssessmentDraft,
  canContinueFromScreen,
  getAssessmentScreens,
  getAssessmentSteps,
  normalizeAssessmentDraft,
  pregnancyQuestionApplies,
} from "@/lib/assessment/flow";

describe("assessment flow", () => {
  it("requires all emergency answers before continuing and accepts no as an answer", () => {
    const draft = createInitialAssessmentDraft();
    expect(canContinueFromStep("emergency", draft)).toBe(false);
    draft.emergencyCheck = Object.fromEntries([
      "worstHeadacheOrLossOfConsciousness", "chestPainWithBreathlessnessOrSweating", "coughingBlood",
      "rigidAbdomenOrVomitingBlood", "newLegWeaknessOrBladderBowelChange", "majorTrauma",
      "suddenSevereScrotalPain", "possibleSepsisSigns",
    ].map((key) => [key, "NO"])) as typeof draft.emergencyCheck;
    expect(canContinueFromStep("emergency", draft)).toBe(true);
  });

  it("requires a server consent token and selects conditional profile steps", () => {
    const draft = createInitialAssessmentDraft();
    expect(canContinueFromStep("consent", draft)).toBe(false);
    draft.consentAccepted = true;
    expect(canContinueFromStep("consent", draft)).toBe(true);
    draft.profile.ageYears = 12;
    draft.profile.sex = "FEMALE";
    expect(getAssessmentSteps(draft)).toContain("guardian-consent");
    expect(pregnancyQuestionApplies(draft.profile)).toBe(true);
    expect(getAssessmentSteps(draft)).toContain("pregnancy");
    draft.profile.ageYears = "NOT_SURE";
    expect(pregnancyQuestionApplies(draft.profile)).toBe(false);
  });

  it("requires guardian confirmation and accepts Not sure for age and symptom questions", () => {
    const draft = createInitialAssessmentDraft();
    draft.profile.ageYears = 15;
    expect(canContinueFromStep("age", draft)).toBe(true);
    expect(canContinueFromStep("guardian-consent", draft)).toBe(false);
    draft.profile.guardianConsent = true;
    expect(canContinueFromStep("guardian-consent", draft)).toBe(true);
    draft.symptomInterview.severity = "NOT_SURE";
    expect(canContinueFromStep("severity", draft)).toBe(true);
    expect(answerIsNotSure(draft.symptomInterview.severity)).toBe(true);
    expect(answerIsNotSure("YES")).toBe(false);
  });

  it("adds only the selected region's follow-up questions", () => {
    const draft = createInitialAssessmentDraft();
    expect(getAssessmentSteps(draft).some((step) => step.startsWith("followup:"))).toBe(false);
    draft.bodyRegion = { region: "BACK", subregion: "SPINE", side: "MIDLINE", view: "BACK" };
    const steps = getAssessmentSteps(draft);
    expect(steps).toContain("followup:spineLegWeakness");
    expect(steps).toContain("followup:spineBladderBowelChange");
    expect(steps).not.toContain("followup:headSeizure");
  });

  it("keeps urgent warning answers in the flow and includes only relevant screens", () => {
    const draft = createInitialAssessmentDraft();
    draft.warningSelection = "SIGNS";
    draft.emergencyCheck.majorTrauma = "YES";
    expect(canContinueFromScreen("warning", draft)).toBe(false);
    draft.warningHistoryAnswer = "NO";
    expect(canContinueFromScreen("warning", draft)).toBe(true);

    draft.profile = { subject: "ME", ageYears: 28, sex: "FEMALE" };
    draft.bodyRegion = { region: "BACK", subregion: "SPINE", side: "MIDLINE", view: "BACK" };
    const screens = getAssessmentScreens(draft);
    expect(screens).toContain("pregnancy");
    expect(screens).toContain("breastfeeding");
    expect(screens).toContain("followup:spineLegWeakness");
    expect(screens).not.toContain("followup:headSeizure");
    expect(screens).toContain("safety");
    expect(screens.at(-1)).toBe("note");
  });

  it("restores only valid enums and preserves map view and follow-up answers", () => {
    const draft = normalizeAssessmentDraft({
      mapView: "BACK",
      bodyRegion: { region: "BACK", subregion: "SPINE", side: "MIDLINE", view: "BACK" },
      regionFollowUps: { spineNumbness: "NOT_SURE", unrelated: "YES" },
      profile: { ageYears: 500, sex: "HACKED" },
      symptomInterview: { chiefComplaint: "x".repeat(600), severity: 11 },
    });
    expect(draft.mapView).toBe("BACK");
    expect(draft.bodyRegion?.region).toBe("BACK");
    expect(draft.regionFollowUps.spineNumbness).toBe("NOT_SURE");
    expect(draft.profile.ageYears).toBeUndefined();
    expect(draft.profile.sex).toBeUndefined();
    expect(draft.symptomInterview.chiefComplaint).toHaveLength(500);
    expect(draft.symptomInterview.severity).toBeUndefined();
  });

  it("normalizes an unknown body subregion to no selection", () => {
    const draft = normalizeAssessmentDraft({ bodyRegion: { region: "BACK", subregion: "UNKNOWN", side: "MIDLINE", view: "BACK" } });
    expect(draft.bodyRegion).toBeUndefined();
    expect(canContinueFromStep("body-subregion", draft)).toBe(false);
  });

  it("creates a structured request with safe defaults and without free-text triage", () => {
    const draft = createInitialAssessmentDraft();
    draft.consentAccepted = true;
    draft.consentToken = "signed-token";
    draft.profile = { subject: "ME", ageYears: 30, sex: "FEMALE", pregnancy: "NOT_SURE", guardianConsent: false };
    draft.bodyRegion = { region: "ABDOMEN", subregion: "LOWER_ABDOMEN_RIGHT", side: "RIGHT", view: "FRONT" };
    draft.symptomInterview = {
      onset: "NOT_SURE", duration: "NOT_SURE", severity: "NOT_SURE", character: [], betterBy: [], worseBy: [],
      cancerHistory: "NO", chiefComplaint: "clinician-only note",
    };
    draft.previousImaging = { hasPreviousImaging: "NO" };
    const input = createAssessmentInput(draft);
    expect(input.profile.pregnancy).toBe("NOT_SURE");
    expect(input.symptomInterview.chiefComplaint).toBe("clinician-only note");
    expect(input.symptomInterview.character).toEqual(["NOT_SURE"]);
    expect(input.safetyScreen.pacemakerOrIcd).toBe("NOT_SURE");
    expect(input.emergencyCheck.majorTrauma).toBe("NO");
  });
});
