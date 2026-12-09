import { describe, expect, it } from "vitest";
import { AppError, type AssessmentEngineInput, type EmergencyCheck, type SafetyScreen, type RegionFollowUps } from "@scanfiti/shared";
import {
  assess,
  assessEmergencyCheck,
  assessmentDisplayMessage,
  assessmentMessageForOutcome,
  clinicalRuleRegistry,
  examinationLabel,
  resolveOutcome,
  TRIAGE_RULESET_VERSION,
} from "../src/index";

const emergencyNo: EmergencyCheck = {
  worstHeadacheOrLossOfConsciousness: "NO",
  chestPainWithBreathlessnessOrSweating: "NO",
  coughingBlood: "NO",
  rigidAbdomenOrVomitingBlood: "NO",
  newLegWeaknessOrBladderBowelChange: "NO",
  majorTrauma: "NO",
  suddenSevereScrotalPain: "NO",
  possibleSepsisSigns: "NO",
};

const safetyNo: SafetyScreen = {
  pacemakerOrIcd: "NO",
  cochlearImplant: "NO",
  aneurysmClip: "NO",
  neurostimulator: "NO",
  insulinPump: "NO",
  otherImplant: "NO",
  metalFragmentsOrShrapnel: "NO",
  kidneyDiseaseOrDialysis: "NO",
  diabetes: "NO",
  contrastAllergy: "NO",
  metforminUse: "NO",
  thyroidDisease: "NO",
  claustrophobia: "NO",
  breastfeeding: "NO",
};

const followUpsNotAsked: RegionFollowUps = {
  headVisionChange: "NOT_ASKED",
  headSeizure: "NOT_ASKED",
  spineLegWeakness: "NOT_ASKED",
  spineNumbness: "NOT_ASKED",
  spineBladderBowelChange: "NOT_ASKED",
  musculoskeletalCanBearWeight: "NOT_ASKED",
  musculoskeletalVisibleDeformity: "NOT_ASKED",
};

type AssessmentPatch = {
  emergencyCheck?: Partial<EmergencyCheck>;
  profile?: Partial<AssessmentEngineInput["profile"]>;
  bodyRegion?: Partial<AssessmentEngineInput["bodyRegion"]>;
  symptomInterview?: Partial<AssessmentEngineInput["symptomInterview"]>;
  regionFollowUps?: Partial<RegionFollowUps>;
  safetyScreen?: Partial<SafetyScreen>;
  previousImaging?: Partial<AssessmentEngineInput["previousImaging"]>;
};

function makeAssessment(patch: AssessmentPatch = {}): AssessmentEngineInput {
  return {
    emergencyCheck: { ...emergencyNo, ...patch.emergencyCheck },
    profile: { ageYears: 34, sex: "FEMALE", pregnancy: "NO", ...patch.profile },
    bodyRegion: { region: "BACK", subregion: "SPINE", side: "MIDLINE", view: "BACK", ...patch.bodyRegion },
    symptomInterview: {
      onset: "GRADUAL",
      duration: "ONE_TO_THREE_DAYS",
      severity: 5,
      character: ["ACHING"],
      betterBy: ["REST"],
      worseBy: ["MOVEMENT"],
      cancerHistory: "NO",
      ...patch.symptomInterview,
    },
    regionFollowUps: { ...followUpsNotAsked, ...patch.regionFollowUps },
    safetyScreen: { ...safetyNo, ...patch.safetyScreen },
    previousImaging: {
      hasPreviousImaging: "NO",
      type: "NOT_APPLICABLE",
      approxDate: "NOT_APPLICABLE",
      reportExists: "NOT_APPLICABLE",
      ...patch.previousImaging,
    },
  };
}

const emergencyCases = Object.keys(emergencyNo).map((key) => ({
  name: "stops for emergency answer " + key,
  patch: { emergencyCheck: { [key]: "YES" } as Partial<EmergencyCheck> },
  status: "EMERGENCY" as const,
  modalities: [] as string[],
}));

const goldenCases: Array<{
  name: string;
  patch: AssessmentPatch;
  status: "SUGGESTION" | "CLINICIAN_REVIEW" | "NO_SAFE_SUGGESTION" | "EMERGENCY";
  modalities: string[];
}> = [
  ...emergencyCases,
  { name: "pregnant with right lower abdominal pain", patch: { profile: { pregnancy: "YES" }, bodyRegion: { region: "ABDOMEN", subregion: "LOWER_ABDOMEN_RIGHT", side: "RIGHT" } }, status: "CLINICIAN_REVIEW", modalities: ["ULTRASOUND"] },
  { name: "pregnant with upper abdominal symptoms", patch: { profile: { pregnancy: "YES" }, bodyRegion: { region: "ABDOMEN", subregion: "UPPER_ABDOMEN_RIGHT", side: "RIGHT" } }, status: "CLINICIAN_REVIEW", modalities: ["ULTRASOUND"] },
  { name: "uncertain pregnancy with abdomen symptoms", patch: { profile: { pregnancy: "NOT_SURE" }, bodyRegion: { region: "ABDOMEN" } }, status: "CLINICIAN_REVIEW", modalities: ["ULTRASOUND"] },
  { name: "pacemaker with sciatica", patch: { safetyScreen: { pacemakerOrIcd: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "cochlear implant holds MRI", patch: { safetyScreen: { cochlearImplant: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "aneurysm clip holds MRI", patch: { safetyScreen: { aneurysmClip: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "neurostimulator holds MRI", patch: { safetyScreen: { neurostimulator: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "insulin pump holds MRI", patch: { safetyScreen: { insulinPump: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "other implant holds MRI", patch: { safetyScreen: { otherImplant: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "metal fragments hold MRI", patch: { safetyScreen: { metalFragmentsOrShrapnel: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY"] },
  { name: "unknown implant details keep MRI for team review", patch: { safetyScreen: { pacemakerOrIcd: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "kidney disease raises contrast flag", patch: { safetyScreen: { kidneyDiseaseOrDialysis: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "diabetes raises contrast flag", patch: { safetyScreen: { diabetes: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "contrast reaction raises review flag", patch: { safetyScreen: { contrastAllergy: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "metformin use raises contrast flag", patch: { safetyScreen: { metforminUse: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "thyroid disease raises contrast flag", patch: { safetyScreen: { thyroidDisease: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "uncertain contrast answers receive review", patch: { safetyScreen: { kidneyDiseaseOrDialysis: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "claustrophobia is raised for discussion", patch: { safetyScreen: { claustrophobia: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "uncertain claustrophobia is raised for discussion", patch: { safetyScreen: { claustrophobia: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "breastfeeding is included in handoff", patch: { safetyScreen: { breastfeeding: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "uncertain breastfeeding is included in handoff", patch: { safetyScreen: { breastfeeding: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "child with a limp has pediatric review", patch: { profile: { ageYears: 8 }, bodyRegion: { region: "LOWER_LIMB", subregion: "KNEE", side: "LEFT" }, regionFollowUps: { musculoskeletalCanBearWeight: "NO", musculoskeletalVisibleDeformity: "NO" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "ULTRASOUND"] },
  { name: "age not known needs review", patch: { profile: { ageYears: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "cancer history needs review", patch: { symptomInterview: { cancerHistory: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "uncertain cancer history needs review", patch: { symptomInterview: { cancerHistory: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "head seizure stops scan options", patch: { bodyRegion: { region: "HEAD", subregion: "GENERAL" }, regionFollowUps: { headSeizure: "YES" } }, status: "EMERGENCY", modalities: [] },
  { name: "spine weakness stops scan options", patch: { regionFollowUps: { spineLegWeakness: "YES" } }, status: "EMERGENCY", modalities: [] },
  { name: "spine bladder or bowel change stops scan options", patch: { regionFollowUps: { spineBladderBowelChange: "YES" } }, status: "EMERGENCY", modalities: [] },
  { name: "spine numbness gets review", patch: { regionFollowUps: { spineNumbness: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "uncertain spine numbness gets review", patch: { regionFollowUps: { spineNumbness: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
  { name: "new vision change gets review", patch: { bodyRegion: { region: "HEAD", subregion: "EYE" }, regionFollowUps: { headVisionChange: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["CT", "MRI"] },
  { name: "uncertain vision change gets review", patch: { bodyRegion: { region: "HEAD" }, regionFollowUps: { headVisionChange: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["CT", "MRI"] },
  { name: "not bearing weight gets review", patch: { bodyRegion: { region: "LOWER_LIMB", subregion: "ANKLE" }, regionFollowUps: { musculoskeletalCanBearWeight: "NO", musculoskeletalVisibleDeformity: "NO" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "ULTRASOUND"] },
  { name: "visible deformity gets review", patch: { bodyRegion: { region: "UPPER_LIMB", subregion: "WRIST" }, regionFollowUps: { musculoskeletalVisibleDeformity: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "ULTRASOUND"] },
  { name: "uncertain weight bearing gets review", patch: { bodyRegion: { region: "LOWER_LIMB" }, regionFollowUps: { musculoskeletalCanBearWeight: "NOT_SURE" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "ULTRASOUND"] },
  { name: "chest pain with breathlessness or sweating is emergency", patch: { emergencyCheck: { chestPainWithBreathlessnessOrSweating: "YES" }, bodyRegion: { region: "CHEST" } }, status: "EMERGENCY", modalities: [] },
  { name: "head options include CT and MRI", patch: { bodyRegion: { region: "HEAD", subregion: "HEAD_FRONT" }, regionFollowUps: { headVisionChange: "NO", headSeizure: "NO" } }, status: "CLINICIAN_REVIEW", modalities: ["CT", "MRI"] },
  { name: "neck options include X-ray CT and MRI", patch: { bodyRegion: { region: "NECK", subregion: "NECK_FRONT" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "CT", "MRI"] },
  { name: "chest options include X-ray and CT", patch: { bodyRegion: { region: "CHEST", subregion: "CHEST_CENTER" } }, status: "CLINICIAN_REVIEW", modalities: ["XRAY", "CT"] },
  { name: "pelvic options include ultrasound and CT", patch: { bodyRegion: { region: "PELVIS", subregion: "PELVIS_GENERAL" } }, status: "CLINICIAN_REVIEW", modalities: ["ULTRASOUND", "CT"] },
  { name: "other area has no safe scan suggestion", patch: { bodyRegion: { region: "OTHER", subregion: "OTHER" } }, status: "NO_SAFE_SUGGESTION", modalities: [] },
  { name: "previous imaging is included in safety flags", patch: { previousImaging: { hasPreviousImaging: "YES", type: "MRI", approxDate: "ONE_TO_SIX_MONTHS", reportExists: "YES" } }, status: "CLINICIAN_REVIEW", modalities: ["MRI", "XRAY"] },
];

describe("provisional server triage rules", () => {
  it("keeps every clinical rule pending until radiologist review", () => {
    expect(clinicalRuleRegistry.length).toBeGreaterThanOrEqual(13);
    expect(clinicalRuleRegistry.every((rule) => rule.clinicalReview === "pending")).toBe(true);
  });

  it("handles the emergency check one answer at a time", () => {
    expect(assessEmergencyCheck({})).toBe(false);
    expect(assessEmergencyCheck({ coughingBlood: "NO" })).toBe(false);
    expect(assessEmergencyCheck({ coughingBlood: "YES" })).toBe(true);
    expect(() => assessEmergencyCheck({ coughingBlood: "MAYBE" })).toThrowError(AppError);
    expect(() => assessEmergencyCheck({ unrecognized: "YES" })).toThrowError(AppError);
  });

  it("resolves each outcome and its matching plain-language message", () => {
    expect(resolveOutcome(0, false)).toBe("NO_SAFE_SUGGESTION");
    expect(resolveOutcome(0, true)).toBe("CLINICIAN_REVIEW");
    expect(resolveOutcome(2, true)).toBe("CLINICIAN_REVIEW");
    expect(resolveOutcome(2, false)).toBe("SUGGESTION");
    expect(assessmentMessageForOutcome("NO_SAFE_SUGGESTION")).toContain("No scan suggestion");
    expect(assessmentMessageForOutcome("CLINICIAN_REVIEW")).toContain("pending clinical review");
    expect(assessmentMessageForOutcome("SUGGESTION")).toContain("discussion with a clinician");
    expect(assessmentMessageForOutcome("EMERGENCY")).toBe("Call 999 / 112 or go to the nearest emergency department now.");
  });

  it("uses the requested wording when no scan is listed or no safe label is available", () => {
    expect(assessmentDisplayMessage("CLINICIAN_REVIEW", 0)).toBe("Imaging is usually not needed first for this. A clinician can advise on next steps.");
    expect(assessmentDisplayMessage("NO_SAFE_SUGGESTION", 0)).toBe("We can't safely name a scan from these answers. Please see a doctor.");
  });

  it.each(goldenCases)("golden: %s", ({ patch, status, modalities }) => {
    const result = assess(makeAssessment(patch));
    expect(result.status).toBe(status);
    expect(result.ruleVersionId).toBe(TRIAGE_RULESET_VERSION);
    expect(result.options.map((option) => option.modality)).toEqual(modalities);
    if (status === "EMERGENCY") {
      expect(result.options).toEqual([]);
      expect(result.prepChecklists).toEqual([]);
    }
  });

  it("blocks CT during pregnancy review and records why", () => {
    const result = assess(makeAssessment({ profile: { pregnancy: "YES" }, bodyRegion: { region: "ABDOMEN", subregion: "UPPER_ABDOMEN_RIGHT" } }));
    expect(result.whyNot.find((entry) => entry.modality === "CT")).toMatchObject({ level: "BLOCK", reason: expect.stringContaining("pregnancy") });
  });

  it("adds plain-language reasons and preparation for every listed option", () => {
    const result = assess(makeAssessment({ bodyRegion: { region: "NECK", subregion: "NECK_FRONT" } }));
    expect(result.options.every((option) => option.reason.length > 20)).toBe(true);
    expect(result.prepChecklists.map((item) => item.modality)).toEqual(result.options.map((item) => item.modality));
    expect(result.options.every((item) => item.clinicalReview === "pending")).toBe(true);
    expect(result.options.every((item) => item.usesIonizingRadiation === (item.modality === "XRAY" || item.modality === "CT"))).toBe(true);
  });

  it("formats the requested examination labels with selected side and subregion", () => {
    expect(examinationLabel("XRAY", { region: "LOWER_LIMB", subregion: "KNEE", side: "LEFT" })).toBe("X-ray of the left knee (usually 2 views)");
    expect(examinationLabel("ULTRASOUND", { region: "ABDOMEN", subregion: "UPPER_ABDOMEN_RIGHT", side: "RIGHT" })).toBe("Abdominal ultrasound (upper right area)");
    expect(examinationLabel("ULTRASOUND", { region: "PELVIS", subregion: "PELVIS_GENERAL", side: "MIDLINE" })).toBe("Pelvic ultrasound");
    expect(examinationLabel("MRI", { region: "BACK", subregion: "SPINE", side: "MIDLINE" })).toBe("MRI of the spine (lower back or the area you chose)");
    expect(examinationLabel("CT", { region: "HEAD", subregion: "GENERAL", side: "MIDLINE" })).toBe("CT scan of the head");
    expect(examinationLabel("XRAY", { region: "CHEST", subregion: "GENERAL", side: "MIDLINE" })).toBe("Chest X-ray");
    expect(examinationLabel("MRI", { region: "CHEST", subregion: "CHEST_LEFT", side: "LEFT" })).toBe("MRI of the left chest");
    expect(examinationLabel("MRI", { region: "OTHER", subregion: "OTHER", side: "NOT_SURE" })).toBe("MRI of the selected area");
  });

  it.each([
    ["HEAD", ["GENERAL", "HEAD_FRONT", "HEAD_BACK", "EYE", "EAR", "JAW", "OTHER"]],
    ["NECK", ["GENERAL", "NECK_FRONT", "NECK_BACK", "OTHER"]],
    ["CHEST", ["GENERAL", "CHEST_CENTER", "CHEST_LEFT", "CHEST_RIGHT"]],
    ["ABDOMEN", ["GENERAL", "UPPER_ABDOMEN_RIGHT", "UPPER_ABDOMEN_MIDDLE", "UPPER_ABDOMEN_LEFT", "LOWER_ABDOMEN_RIGHT", "LOWER_ABDOMEN_MIDDLE", "LOWER_ABDOMEN_LEFT"]],
    ["PELVIS", ["PELVIS_GENERAL", "GENERAL", "OTHER"]],
    ["BACK", ["GENERAL", "UPPER_BACK", "LOWER_BACK", "SPINE"]],
    ["UPPER_LIMB", ["SHOULDER", "UPPER_ARM", "ELBOW", "FOREARM", "WRIST", "HAND", "GENERAL"]],
    ["LOWER_LIMB", ["HIP", "THIGH", "KNEE", "LOWER_LEG", "ANKLE", "FOOT", "GENERAL"]],
    ["OTHER", ["OTHER", "GENERAL"]],
  ] as const)("formats all body-map subregions for %s", (region, subregions) => {
    for (const subregion of subregions) {
      const label = examinationLabel("CT", { region, subregion, side: "MIDLINE" });
      expect(label).toContain("CT scan of the");
      expect(label.length).toBeGreaterThan(12);
    }
  });

  it("falls back to the body region when the subregion is not sure and includes both sides", () => {
    const result = assess(makeAssessment({ bodyRegion: { region: "BACK", subregion: "NOT_SURE", side: "BOTH" } }));
    expect(result.options[0]?.examination).toBe("MRI of the back or spine (both sides)");
  });

  it("returns an emergency result with every modality blocked after a red flag", () => {
    const result = assess(makeAssessment({ emergencyCheck: { majorTrauma: "YES" } }));
    expect(result.status).toBe("EMERGENCY");
    expect(result.message).toBe("Call 999 / 112 or go to the nearest emergency department now.");
    expect(result.whyNot).toHaveLength(4);
    expect(result.whyNot.every((entry) => entry.level === "BLOCK")).toBe(true);
    expect(result.ruleTrace.filter((entry) => entry.state === "SKIPPED")).toHaveLength(clinicalRuleRegistry.length - 2);
    expect(result.indicativeExaminations?.length).toBeGreaterThanOrEqual(1);
    expect(result.indicativeExaminations?.length).toBeLessThanOrEqual(3);
    expect(result.indicativeExaminations?.every((item) => item.clinicalReview === "pending")).toBe(true);
    expect(result.ruleTrace.find((entry) => entry.ruleId === "emergency-indicative-imaging")).toMatchObject({ state: "APPLIED", clinicalReview: "pending" });
  });

  it.each(emergencyCases)("adds information-only examples for warning sign: $name", ({ patch }) => {
    const result = assess(makeAssessment(patch));
    expect(result.status).toBe("EMERGENCY");
    expect(result.options).toEqual([]);
    expect(result.indicativeExaminations?.length).toBeGreaterThanOrEqual(1);
  });

  it("deduplicates overlapping chest warning examples", () => {
    const result = assess(makeAssessment({ emergencyCheck: { chestPainWithBreathlessnessOrSweating: "YES", coughingBlood: "YES" } }));
    expect(result.indicativeExaminations?.map((item) => item.modality)).toEqual(["ECG", "XRAY", "CT"]);
  });

  it("uses a generic selected-area fallback for possible sepsis signs", () => {
    const result = assess(makeAssessment({
      emergencyCheck: { possibleSepsisSigns: "YES" },
      bodyRegion: { region: "OTHER", subregion: "OTHER" },
    }));
    expect(result.indicativeExaminations?.[0]?.examination).toBe("CT scan of the selected area");
  });

  it.each([
    ["HEAD", "GENERAL"], ["NECK", "GENERAL"], ["CHEST", "GENERAL"], ["ABDOMEN", "GENERAL"],
    ["PELVIS", "PELVIS_GENERAL"], ["BACK", "SPINE"], ["UPPER_LIMB", "SHOULDER"],
    ["LOWER_LIMB", "KNEE"], ["OTHER", "OTHER"],
  ] as const)("formats the emergency information list for area %s/%s", (region, subregion) => {
    const result = assess(makeAssessment({
      emergencyCheck: { majorTrauma: "YES" },
      bodyRegion: { region, subregion, side: "LEFT" },
    }));
    expect(result.status).toBe("EMERGENCY");
    expect(result.indicativeExaminations?.length).toBeGreaterThanOrEqual(1);
    expect(result.indicativeExaminations?.length).toBeLessThanOrEqual(3);
    expect(result.indicativeExaminations?.every((item) => item.examination.length > 10)).toBe(true);
  });

  it.each([
    ["head seizure", { bodyRegion: { region: "HEAD", subregion: "GENERAL" }, regionFollowUps: { headSeizure: "YES" } }],
    ["spine weakness", { regionFollowUps: { spineLegWeakness: "YES" } }],
    ["spine bladder/bowel change", { regionFollowUps: { spineBladderBowelChange: "YES" } }],
  ] as const)("adds information-only examples for follow-up emergency: %s", (_name, patch) => {
    const result = assess(makeAssessment(patch));
    expect(result.status).toBe("EMERGENCY");
    expect(result.indicativeExaminations?.length).toBeGreaterThanOrEqual(1);
  });

  it.each(["PAST", "NOT_SURE"] as const)("reviews a historical or uncertain warning sign (%s)", (answer) => {
    const result = assess(makeAssessment({ emergencyCheck: { coughingBlood: answer } }));
    const trace = result.ruleTrace.find((entry) => entry.ruleId === "historical-emergency-review");
    expect(result.status).toBe("CLINICIAN_REVIEW");
    expect(trace).toMatchObject({ state: "APPLIED" });
    expect(result.safetyFlags).toContainEqual(expect.objectContaining({ id: "historical-emergency-review", level: "REVIEW" }));
  });

  it("rejects invalid structured engine input with a typed error", () => {
    expect(() => assess(makeAssessment({ symptomInterview: { severity: 11 } }) as unknown as AssessmentEngineInput)).toThrowError(AppError);
  });
});

export const goldenAssessmentCaseCount = goldenCases.length;
