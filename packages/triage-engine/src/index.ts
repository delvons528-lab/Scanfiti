import {
  AppError,
  assessmentEngineInputSchema,
  emergencyCheckSchema,
  emergencyCheckProgressSchema,
  type AssessmentEngineInput,
  type EmergencyCheck,
} from "@scanfiti/shared";

export const TRIAGE_RULESET_VERSION = "0.3-pending" as const;
export const CLINICAL_REVIEW_PENDING = "pending" as const;

export type Outcome = "SUGGESTION" | "CLINICIAN_REVIEW" | "NO_SAFE_SUGGESTION" | "EMERGENCY";
export type ScanModality = "XRAY" | "ULTRASOUND" | "CT" | "MRI";
export type ExaminationModality = ScanModality | "ECG";
export type SafetyFlagLevel = "BLOCK" | "REVIEW" | "INFO";
export type ClinicalRuleId =
  | "emergency-red-flags"
  | "historical-emergency-review"
  | "pediatric-review"
  | "pregnancy-review"
  | "cancer-history-review"
  | "mri-device-screen"
  | "ct-contrast-screen"
  | "claustrophobia-review"
  | "breastfeeding-information"
  | "region-scan-options"
  | "pregnancy-lower-abdomen-options"
  | "modality-question-mapping"
  | "draft-examination-target"
  | "emergency-indicative-imaging"
  | "spine-emergency-follow-up"
  | "head-emergency-follow-up"
  | "spine-numbness-review"
  | "head-vision-review"
  | "musculoskeletal-review";

export interface ClinicalRuleDefinition {
  id: ClinicalRuleId;
  summary: string;
  clinicalReview: "pending" | "approved";
}

export const clinicalRuleRegistry = [
  { id: "emergency-red-flags", summary: "Stop when a warning sign is reported as happening now.", clinicalReview: "pending" },
  { id: "historical-emergency-review", summary: "Previous or uncertain warning signs receive clinician review.", clinicalReview: "pending" },
  { id: "pediatric-review", summary: "Age under 16 or unknown age receives clinician review.", clinicalReview: "pending" },
  { id: "pregnancy-review", summary: "Reported or uncertain pregnancy receives clinician review.", clinicalReview: "pending" },
  { id: "cancer-history-review", summary: "Reported or uncertain cancer history receives clinician review.", clinicalReview: "pending" },
  { id: "mri-device-screen", summary: "MRI is withheld from the options when a device or metal risk is reported.", clinicalReview: "pending" },
  { id: "ct-contrast-screen", summary: "Contrast-related answers are raised for clinician review.", clinicalReview: "pending" },
  { id: "claustrophobia-review", summary: "Claustrophobia is raised for MRI team review.", clinicalReview: "pending" },
  { id: "breastfeeding-information", summary: "Breastfeeding is included in the clinician safety handoff.", clinicalReview: "pending" },
  { id: "region-scan-options", summary: "Body region maps to provisional scan options to discuss.", clinicalReview: "pending" },
  { id: "pregnancy-lower-abdomen-options", summary: "Pregnancy with lower-right abdominal pain prioritizes ultrasound and holds CT.", clinicalReview: "pending" },
  { id: "modality-question-mapping", summary: "Shared symptom answers are summarized by modality; available MRI and CT safety checks affect provisional options.", clinicalReview: "pending" },
  { id: "draft-examination-target", summary: "A selected body area is formatted as a provisional examination label; it does not choose views, sequences, contrast, or determine need.", clinicalReview: "pending" },
  { id: "emergency-indicative-imaging", summary: "Information-only emergency examination examples are mapped from reported warning signs and area; emergency teams decide what is needed.", clinicalReview: "pending" },
  { id: "spine-emergency-follow-up", summary: "New spine weakness or bladder/bowel changes stop the flow for emergency care.", clinicalReview: "pending" },
  { id: "head-emergency-follow-up", summary: "A recent seizure stops the flow for emergency care.", clinicalReview: "pending" },
  { id: "spine-numbness-review", summary: "New spine numbness or tingling is raised for clinician review.", clinicalReview: "pending" },
  { id: "head-vision-review", summary: "A new head-related vision change is raised for clinician review.", clinicalReview: "pending" },
  { id: "musculoskeletal-review", summary: "Inability to bear weight or visible deformity receives clinician review.", clinicalReview: "pending" },
] as const satisfies readonly ClinicalRuleDefinition[];

export interface RuleTraceEntry {
  ruleId: ClinicalRuleId;
  clinicalReview: "pending" | "approved";
  state: "APPLIED" | "NOT_MATCHED" | "SKIPPED";
  detail: string;
}

export interface RankedScanOption {
  modality: ScanModality;
  rank: number;
  examination: string;
  clinicalReview: "pending";
  usesIonizingRadiation: boolean;
  reason: string;
}

export interface IndicativeExamination {
  modality: ExaminationModality;
  examination: string;
  reason: string;
  clinicalReview: "pending";
}

export interface WhyNotEntry {
  modality: ScanModality;
  reason: string;
  level: SafetyFlagLevel;
}

export interface SafetyFlag {
  id: string;
  level: SafetyFlagLevel;
  label: string;
  detail: string;
}

export interface PrepChecklist {
  modality: ScanModality;
  items: readonly string[];
}

export interface AssessmentResult {
  status: Outcome;
  ruleVersionId: typeof TRIAGE_RULESET_VERSION;
  ruleTrace: readonly RuleTraceEntry[];
  options: readonly RankedScanOption[];
  whyNot: readonly WhyNotEntry[];
  safetyFlags: readonly SafetyFlag[];
  prepChecklists: readonly PrepChecklist[];
  message: string;
  displayMessage: string;
  indicativeExaminations?: readonly IndicativeExamination[];
}

export const EMERGENCY_MESSAGE = "Call 999 / 112 or go to the nearest emergency department now.";

const allModalities: readonly ScanModality[] = ["XRAY", "ULTRASOUND", "CT", "MRI"];

const modalityReasons: Record<ScanModality, string> = {
  XRAY: "This draft maps the selected area to an X-ray examination to discuss. A clinician must confirm whether imaging is appropriate and which views are needed.",
  ULTRASOUND: "This draft maps the selected area to an ultrasound examination to discuss. A clinician must confirm whether imaging is appropriate and what preparation is needed.",
  CT: "This draft maps the selected area to a CT examination to discuss. A clinician must confirm whether imaging is appropriate and whether contrast is needed.",
  MRI: "This draft maps the selected area to an MRI examination to discuss. A clinician must confirm whether imaging is appropriate and which sequences are needed.",
};

const regionLabels: Record<AssessmentEngineInput["bodyRegion"]["region"], string> = {
  HEAD: "head",
  NECK: "neck",
  CHEST: "chest",
  ABDOMEN: "abdomen",
  PELVIS: "pelvis",
  BACK: "back or spine",
  UPPER_LIMB: "arm",
  LOWER_LIMB: "leg",
  OTHER: "selected area",
};

const subregionLabels: Partial<Record<AssessmentEngineInput["bodyRegion"]["subregion"], string>> = {
  HEAD_FRONT: "front of the head",
  HEAD_BACK: "back of the head",
  EYE: "eye area",
  EAR: "ear area",
  JAW: "jaw",
  NECK_FRONT: "front of the neck",
  NECK_BACK: "back of the neck",
  CHEST_CENTER: "center of the chest",
  CHEST_LEFT: "left chest",
  CHEST_RIGHT: "right chest",
  UPPER_ABDOMEN_RIGHT: "upper right abdomen",
  UPPER_ABDOMEN_MIDDLE: "upper middle abdomen",
  UPPER_ABDOMEN_LEFT: "upper left abdomen",
  LOWER_ABDOMEN_RIGHT: "lower right abdomen",
  LOWER_ABDOMEN_MIDDLE: "lower middle abdomen",
  LOWER_ABDOMEN_LEFT: "lower left abdomen",
  PELVIS_GENERAL: "pelvis",
  UPPER_BACK: "upper back",
  LOWER_BACK: "lower back",
  SPINE: "spine",
  SHOULDER: "shoulder",
  UPPER_ARM: "upper arm",
  ELBOW: "elbow",
  FOREARM: "forearm",
  WRIST: "wrist",
  HAND: "hand",
  HIP: "hip",
  THIGH: "thigh",
  KNEE: "knee",
  LOWER_LEG: "lower leg",
  ANKLE: "ankle",
  FOOT: "foot",
};

const modalityExamNames: Record<ExaminationModality, string> = {
  XRAY: "X-ray",
  ULTRASOUND: "Ultrasound",
  CT: "CT scan",
  MRI: "MRI",
  ECG: "Heart tracing (ECG)",
};

type ExaminationArea = Pick<AssessmentEngineInput["bodyRegion"], "region" | "subregion" | "side">;

function examinationTarget(bodyRegion: ExaminationArea): string {
  const region = bodyRegion.region;
  let target = subregionLabels[bodyRegion.subregion] ?? regionLabels[region];
  if (bodyRegion.side === "LEFT" || bodyRegion.side === "RIGHT") {
    const side = bodyRegion.side.toLowerCase();
    if (!target.includes(side)) target = `${side} ${target}`;
  } else if (bodyRegion.side === "BOTH") target = `${target} (both sides)`;
  return target;
}

/** Formats a draft label only; a clinician confirms whether imaging is needed and the protocol. */
export function examinationLabel(modality: ExaminationModality, bodyRegion: ExaminationArea): string {
  if (modality === "ECG") return modalityExamNames.ECG;
  if (modality === "XRAY" && bodyRegion.region === "CHEST") return "Chest X-ray";
  if (modality === "ULTRASOUND" && bodyRegion.region === "ABDOMEN") {
    const abdominalAreas: Partial<Record<AssessmentEngineInput["bodyRegion"]["subregion"], string>> = {
      UPPER_ABDOMEN_RIGHT: "upper right area",
      UPPER_ABDOMEN_MIDDLE: "upper middle area",
      UPPER_ABDOMEN_LEFT: "upper left area",
      LOWER_ABDOMEN_RIGHT: "lower right area",
      LOWER_ABDOMEN_MIDDLE: "lower middle area",
      LOWER_ABDOMEN_LEFT: "lower left area",
    };
    const subregion = abdominalAreas[bodyRegion.subregion];
    return subregion ? `Abdominal ultrasound (${subregion})` : "Abdominal ultrasound";
  }
  if (modality === "ULTRASOUND" && bodyRegion.region === "PELVIS") return "Pelvic ultrasound";
  if (modality === "MRI" && bodyRegion.region === "BACK" && bodyRegion.subregion === "SPINE") {
    return "MRI of the spine (lower back or the area you chose)";
  }
  const target = examinationTarget(bodyRegion);
  const label = `${modalityExamNames[modality]} of the ${target}`;
  if (modality === "XRAY" && bodyRegion.region === "LOWER_LIMB" && bodyRegion.subregion === "KNEE") {
    return `${label} (usually 2 views)`;
  }
  return label;
}

const prepItems: Record<ScanModality, readonly string[]> = {
  XRAY: [
    "Wear clothing that allows access to the area; remove metal items only if the imaging team asks.",
    "Bring appointment or referral details and previous scan reports or images if available.",
    "Ask whether fasting or any hydration instructions apply; follow the imaging centre’s directions.",
  ],
  ULTRASOUND: [
    "Fasting or a full bladder may be requested for some exams; follow the imaging centre’s instructions.",
    "Wear clothing that allows access to the area.",
    "Bring appointment or referral details and previous scan reports or images if available.",
    "Ask the imaging centre whether to change what or when you drink; preparation depends on the exam.",
  ],
  CT: [
    "Ask whether fasting or hydration instructions apply, especially if contrast is planned; follow the imaging centre’s directions.",
    "Tell the imaging team about pregnancy, kidney problems, allergies and medicines before the appointment.",
    "Wear clothing that allows access to the area and bring appointment details, previous scans or reports, and your medicine list if available.",
  ],
  MRI: [
    "The team must check implants, devices and any metal fragments before the scan.",
    "Wear clothing without metal if possible; follow any instructions about food, drink or changing.",
    "Bring appointment details, previous reports and implant or device information if available; tell the team if enclosed spaces are difficult.",
  ],
};

const regionOptions: Record<AssessmentEngineInput["bodyRegion"]["region"], readonly ScanModality[]> = {
  HEAD: ["CT", "MRI"],
  NECK: ["XRAY", "CT", "MRI"],
  CHEST: ["XRAY", "CT"],
  ABDOMEN: ["ULTRASOUND", "CT"],
  PELVIS: ["ULTRASOUND", "CT"],
  BACK: ["MRI", "XRAY"],
  UPPER_LIMB: ["XRAY", "ULTRASOUND"],
  LOWER_LIMB: ["XRAY", "ULTRASOUND"],
  OTHER: [],
};

const emergencyKeys = Object.keys(emergencyCheckSchema.shape) as (keyof EmergencyCheck)[];
const mriRiskKeys = [
  "pacemakerOrIcd",
  "cochlearImplant",
  "aneurysmClip",
  "neurostimulator",
  "insulinPump",
  "otherImplant",
  "metalFragmentsOrShrapnel",
] as const;
const contrastReviewKeys = [
  "kidneyDiseaseOrDialysis",
  "diabetes",
  "contrastAllergy",
  "metforminUse",
  "thyroidDisease",
] as const;

function makeTrace(ruleId: ClinicalRuleId, state: RuleTraceEntry["state"], detail: string): RuleTraceEntry {
  const definition = clinicalRuleRegistry.find((rule) => rule.id === ruleId)!;
  return { ruleId, clinicalReview: definition.clinicalReview, state, detail };
}

function makeSkippedTrace(reason: string): RuleTraceEntry[] {
  return clinicalRuleRegistry
    .filter((rule) => rule.id !== "emergency-red-flags" && rule.id !== "emergency-indicative-imaging")
    .map((rule) => makeTrace(rule.id, "SKIPPED", reason));
}

function hasInitialEmergencyFlag(input: EmergencyCheck): boolean {
  return emergencyKeys.some((key) => input[key] === "YES");
}

function hasHistoricalOrUncertainEmergencyFlag(input: EmergencyCheck): boolean {
  return emergencyKeys.some((key) => input[key] === "PAST" || input[key] === "NOT_SURE");
}

function hasFollowUpEmergencyFlag(input: AssessmentEngineInput): boolean {
  return input.regionFollowUps.spineLegWeakness === "YES"
    || input.regionFollowUps.spineBladderBowelChange === "YES"
    || input.regionFollowUps.headSeizure === "YES";
}

function emergencyResult(
  detail: string,
  trace: readonly RuleTraceEntry[],
  indicativeExaminations: readonly IndicativeExamination[],
): AssessmentResult {
  return {
    status: "EMERGENCY",
    ruleVersionId: TRIAGE_RULESET_VERSION,
    ruleTrace: trace,
    options: [],
    whyNot: allModalities.map((modality) => ({
      modality,
      reason: "An emergency answer stops this assessment. No scan is suggested here.",
      level: "BLOCK",
    })),
    safetyFlags: [{
      id: "emergency",
      level: "BLOCK",
      label: "Emergency care now",
      detail,
    }],
    prepChecklists: [],
    message: EMERGENCY_MESSAGE,
    displayMessage: EMERGENCY_MESSAGE,
    indicativeExaminations,
  };
}

function makeBaseTrace(input: AssessmentEngineInput): RuleTraceEntry[] {
  const trace: RuleTraceEntry[] = [];
  const historicalEmergencyNeedsReview = hasHistoricalOrUncertainEmergencyFlag(input.emergencyCheck);
  trace.push(makeTrace(
    "historical-emergency-review",
    historicalEmergencyNeedsReview ? "APPLIED" : "NOT_MATCHED",
    historicalEmergencyNeedsReview
      ? "A warning sign was reported as previous or uncertain; include its timing and current status in clinician review."
      : "No previous or uncertain warning signs were reported.",
  ));

  const ageNeedsReview = input.profile.ageYears === "NOT_SURE" || input.profile.ageYears < 16;
  trace.push(makeTrace(
    "pediatric-review",
    ageNeedsReview ? "APPLIED" : "NOT_MATCHED",
    ageNeedsReview ? "Age is under 16 or not known; clinician review is required." : "Age is 16 or older.",
  ));

  const pregnancyNeedsReview = input.profile.pregnancy === "YES" || input.profile.pregnancy === "NOT_SURE";
  trace.push(makeTrace(
    "pregnancy-review",
    pregnancyNeedsReview ? "APPLIED" : "NOT_MATCHED",
    pregnancyNeedsReview ? "Pregnancy is reported or not sure; clinician review is required." : "Pregnancy was answered no or does not apply.",
  ));

  const cancerNeedsReview = input.symptomInterview.cancerHistory !== "NO";
  trace.push(makeTrace(
    "cancer-history-review",
    cancerNeedsReview ? "APPLIED" : "NOT_MATCHED",
    cancerNeedsReview ? "Cancer history is reported or not sure; clinician review is required." : "Cancer history was answered no.",
  ));

  const mriRiskValues = mriRiskKeys.map((key) => input.safetyScreen[key]);
  const hasMriRisk = mriRiskValues.includes("YES");
  const hasUncertainMriRisk = mriRiskValues.includes("NOT_SURE");
  trace.push(makeTrace(
    "mri-device-screen",
    hasMriRisk || hasUncertainMriRisk ? "APPLIED" : "NOT_MATCHED",
    hasMriRisk ? "An implant or metal fragment was reported; MRI is held pending MRI-team screening."
      : hasUncertainMriRisk ? "An implant or metal answer is not sure; MRI needs MRI-team screening."
        : "No listed implant or metal fragment was reported.",
  ));

  const hasContrastConcern = contrastReviewKeys.some((key) => input.safetyScreen[key] !== "NO");
  trace.push(makeTrace(
    "ct-contrast-screen",
    hasContrastConcern ? "APPLIED" : "NOT_MATCHED",
    hasContrastConcern ? "One or more contrast-related answers need clinician review before any contrast plan."
      : "No listed contrast-related concern was reported.",
  ));

  const claustrophobiaNeedsReview = input.safetyScreen.claustrophobia !== "NO";
  trace.push(makeTrace(
    "claustrophobia-review",
    claustrophobiaNeedsReview ? "APPLIED" : "NOT_MATCHED",
    claustrophobiaNeedsReview ? "Claustrophobia is reported or not sure; discuss support with the MRI team." : "Claustrophobia was answered no.",
  ));

  const breastfeedingNeedsInfo = input.safetyScreen.breastfeeding !== "NO";
  trace.push(makeTrace(
    "breastfeeding-information",
    breastfeedingNeedsInfo ? "APPLIED" : "NOT_MATCHED",
    breastfeedingNeedsInfo ? "Breastfeeding status should be included in the clinician handoff." : "Breastfeeding was answered no.",
  ));

  const regionHasOptions = regionOptions[input.bodyRegion.region].length > 0;
  trace.push(makeTrace(
    "region-scan-options",
    regionHasOptions ? "APPLIED" : "NOT_MATCHED",
    regionHasOptions ? "Draft region mapping provides options to discuss." : "No draft region mapping is available.",
  ));

  const lowerRightPregnancy = input.bodyRegion.region === "ABDOMEN"
    && input.bodyRegion.subregion === "LOWER_ABDOMEN_RIGHT"
    && input.profile.pregnancy === "YES";
  trace.push(makeTrace(
    "pregnancy-lower-abdomen-options",
    lowerRightPregnancy ? "APPLIED" : "NOT_MATCHED",
    lowerRightPregnancy ? "The pending example rule prioritizes ultrasound and holds CT for clinician review." : "The pregnancy and lower-right abdomen example rule did not match.",
  ));

  trace.push(makeTrace(
    "spine-emergency-follow-up",
    "NOT_MATCHED",
    "No spine emergency follow-up answer was reported.",
  ));

  trace.push(makeTrace(
    "head-emergency-follow-up",
    "NOT_MATCHED",
    "No recent seizure was reported.",
  ));

  const spineNumbnessNeedsReview = input.bodyRegion.region === "BACK"
    && input.regionFollowUps.spineNumbness !== "NO"
    && input.regionFollowUps.spineNumbness !== "NOT_ASKED";
  trace.push(makeTrace(
    "spine-numbness-review",
    spineNumbnessNeedsReview ? "APPLIED" : "NOT_MATCHED",
    spineNumbnessNeedsReview ? "A spine numbness or tingling answer needs clinician review." : "No spine numbness or tingling was reported.",
  ));

  const headVisionNeedsReview = input.bodyRegion.region === "HEAD"
    && input.regionFollowUps.headVisionChange !== "NO"
    && input.regionFollowUps.headVisionChange !== "NOT_ASKED";
  trace.push(makeTrace(
    "head-vision-review",
    headVisionNeedsReview ? "APPLIED" : "NOT_MATCHED",
    headVisionNeedsReview ? "A head-related vision change answer needs clinician review." : "No new vision change was reported.",
  ));

  const mskNeedsReview = input.regionFollowUps.musculoskeletalCanBearWeight === "NO"
    || input.regionFollowUps.musculoskeletalVisibleDeformity === "YES"
    || input.regionFollowUps.musculoskeletalCanBearWeight === "NOT_SURE"
    || input.regionFollowUps.musculoskeletalVisibleDeformity === "NOT_SURE";
  trace.push(makeTrace(
    "musculoskeletal-review",
    mskNeedsReview ? "APPLIED" : "NOT_MATCHED",
    mskNeedsReview ? "Weight-bearing or visible deformity answers need clinician review." : "No musculoskeletal review answer was reported.",
  ));

  const hasDraftExaminationTarget = regionOptions[input.bodyRegion.region].length > 0;
  trace.push(makeTrace(
    "modality-question-mapping",
    hasDraftExaminationTarget ? "APPLIED" : "NOT_MATCHED",
    hasDraftExaminationTarget
      ? "Shared symptom answers are grouped for review; MRI safety and CT contrast screens affect options, while examination labels use the selected area only. All four pathway groupings remain provisional."
      : "No modality questionnaire mapping is available for this area.",
  ));

  trace.push(makeTrace(
    "draft-examination-target",
    hasDraftExaminationTarget ? "APPLIED" : "NOT_MATCHED",
    hasDraftExaminationTarget ? "A provisional examination label is formed from the selected body area; exact protocol and need are not determined." : "No draft examination label is available for this area.",
  ));

  trace.push(makeTrace(
    "emergency-indicative-imaging",
    "NOT_MATCHED",
    "No current emergency stop was triggered, so the information-only emergency examination list is not shown.",
  ));

  return trace;
}

function makeSafetyFlags(input: AssessmentEngineInput): SafetyFlag[] {
  const flags: SafetyFlag[] = [];
  if (hasHistoricalOrUncertainEmergencyFlag(input.emergencyCheck)) {
    flags.push({ id: "historical-emergency-review", level: "REVIEW", label: "Previous or uncertain warning sign", detail: "Tell the clinician which warning sign occurred and when, whether it has stopped, and whether it has changed. If it is happening now, seek urgent help." });
  }
  if (input.profile.ageYears === "NOT_SURE" || input.profile.ageYears < 16) {
    flags.push({ id: "pediatric-review", level: "REVIEW", label: "Pediatric clinician review", detail: "A clinician should review options for anyone under 16 or when age is not known." });
  }
  if (input.profile.pregnancy === "YES" || input.profile.pregnancy === "NOT_SURE") {
    flags.push({ id: "pregnancy-review", level: "REVIEW", label: "Pregnancy review", detail: "Tell the clinician which pregnancy answer applies before any scan is planned." });
  }
  if (input.symptomInterview.cancerHistory !== "NO") {
    flags.push({ id: "cancer-history-review", level: "REVIEW", label: "Cancer history review", detail: "A clinician should consider the reported or uncertain history." });
  }
  if (mriRiskKeys.some((key) => input.safetyScreen[key] === "YES")) {
    flags.push({ id: "mri-device-block", level: "BLOCK", label: "MRI safety screening needed", detail: "MRI is held from the options until the MRI team checks the reported device or metal details." });
  } else if (mriRiskKeys.some((key) => input.safetyScreen[key] === "NOT_SURE")) {
    flags.push({ id: "mri-device-review", level: "REVIEW", label: "MRI safety details unclear", detail: "Confirm implant and metal details with the MRI team before considering MRI." });
  }
  if (contrastReviewKeys.some((key) => input.safetyScreen[key] !== "NO")) {
    flags.push({ id: "contrast-review", level: "REVIEW", label: "Contrast review", detail: "A clinician should review kidney, diabetes, allergy, metformin and thyroid answers before any contrast plan." });
  }
  if (input.safetyScreen.claustrophobia !== "NO") {
    flags.push({ id: "claustrophobia-review", level: "REVIEW", label: "MRI support discussion", detail: "Tell the MRI team if enclosed spaces may be difficult." });
  }
  if (input.safetyScreen.breastfeeding !== "NO") {
    flags.push({ id: "breastfeeding-info", level: "INFO", label: "Breastfeeding information", detail: "Include breastfeeding status when speaking with the clinician and imaging team." });
  }
  if (input.previousImaging.hasPreviousImaging !== "NO") {
    flags.push({ id: "previous-imaging-info", level: "INFO", label: "Previous imaging", detail: "Bring previous images or the report if available." });
  }
  return flags;
}

function baseOptions(input: AssessmentEngineInput): ScanModality[] {
  if (input.profile.pregnancy === "YES"
    && input.bodyRegion.region === "ABDOMEN"
    && input.bodyRegion.subregion === "LOWER_ABDOMEN_RIGHT") return ["ULTRASOUND"];
  return [...regionOptions[input.bodyRegion.region]];
}

function blockedReasons(input: AssessmentEngineInput): Partial<Record<ScanModality, string>> {
  const reasons: Partial<Record<ScanModality, string>> = {};
  if (input.profile.pregnancy !== "NO" && input.profile.pregnancy !== "NOT_APPLICABLE") {
    reasons.CT = "CT is held from these options while pregnancy status needs clinician review.";
  }
  if (mriRiskKeys.some((key) => input.safetyScreen[key] === "YES")) {
    reasons.MRI = "MRI is held until the MRI team checks the reported device or metal details.";
  }
  return reasons;
}

function needsClinicianReview(input: AssessmentEngineInput, flags: readonly SafetyFlag[]): boolean {
  return input.profile.ageYears === "NOT_SURE"
    || (typeof input.profile.ageYears === "number" && input.profile.ageYears < 16)
    || input.profile.pregnancy === "YES"
    || input.profile.pregnancy === "NOT_SURE"
    || input.symptomInterview.cancerHistory !== "NO"
    || flags.some((flag) => flag.level === "REVIEW" || flag.level === "BLOCK");
}

export function resolveOutcome(optionCount: number, clinicianReviewNeeded: boolean): Outcome {
  if (optionCount === 0) {
    return clinicianReviewNeeded ? "CLINICIAN_REVIEW" : "NO_SAFE_SUGGESTION";
  }
  return clinicianReviewNeeded ? "CLINICIAN_REVIEW" : "SUGGESTION";
}

export function assessmentMessageForOutcome(status: Outcome): string {
  if (status === "NO_SAFE_SUGGESTION") {
    return "No scan suggestion is available from these answers. A clinician can help discuss next steps.";
  }
  if (status === "CLINICIAN_REVIEW") {
    return "These are provisional options to discuss with a clinician. The rules are pending clinical review.";
  }
  if (status === "EMERGENCY") return EMERGENCY_MESSAGE;
  return "These general options are for discussion with a clinician, who will confirm whether imaging is appropriate.";
}

export function assessmentDisplayMessage(status: Outcome, optionCount: number): string {
  if (status === "NO_SAFE_SUGGESTION") return "We can't safely name a scan from these answers. Please see a doctor.";
  if (optionCount === 0 && status !== "EMERGENCY") {
    return "Imaging is usually not needed first for this. A clinician can advise on next steps.";
  }
  return assessmentMessageForOutcome(status);
}

function examinationArea(
  region: AssessmentEngineInput["bodyRegion"]["region"],
  subregion: AssessmentEngineInput["bodyRegion"]["subregion"],
  side: AssessmentEngineInput["bodyRegion"]["side"] = "MIDLINE",
): AssessmentEngineInput["bodyRegion"] {
  return { region, subregion, side, view: "NOT_SURE" };
}

function makeIndicativeExaminations(input: AssessmentEngineInput): IndicativeExamination[] {
  const results: IndicativeExamination[] = [];
  const push = (modality: ExaminationModality, area: AssessmentEngineInput["bodyRegion"], reason: string) => {
    const examination = examinationLabel(modality, area);
    if (results.some((item) => item.examination === examination)) return;
    results.push({ modality, examination, reason, clinicalReview: "pending" });
  };
  const chestArea = examinationArea("CHEST", "GENERAL");
  const headArea = examinationArea("HEAD", "GENERAL");
  const abdomenArea = examinationArea("ABDOMEN", "GENERAL");
  const spineArea = examinationArea("BACK", "SPINE", "MIDLINE");
  const pelvisArea = examinationArea("PELVIS", "PELVIS_GENERAL");
  const symptoms = input.emergencyCheck;

  if (symptoms.worstHeadacheOrLossOfConsciousness === "YES") {
    push("CT", headArea, "A CT scan may be considered by the emergency team for some urgent head presentations.");
  }
  if (symptoms.chestPainWithBreathlessnessOrSweating === "YES") {
    push("ECG", chestArea, "A heart tracing may be part of the emergency team's assessment.");
    push("XRAY", chestArea, "A chest X-ray may be considered by the emergency team.");
    push("CT", chestArea, "The team may consider CT if they decide it is needed.");
  }
  if (symptoms.coughingBlood === "YES") {
    push("XRAY", chestArea, "A chest X-ray may be considered by the emergency team.");
    push("CT", chestArea, "The team may consider CT if they decide it is needed.");
  }
  if (symptoms.rigidAbdomenOrVomitingBlood === "YES") {
    push("ULTRASOUND", abdomenArea, "An abdominal ultrasound may be considered by the emergency team.");
    push("CT", abdomenArea, "The team may consider CT if they decide it is needed.");
  }
  if (symptoms.newLegWeaknessOrBladderBowelChange === "YES"
    || input.regionFollowUps.spineLegWeakness === "YES"
    || input.regionFollowUps.spineBladderBowelChange === "YES") {
    push("MRI", spineArea, "The emergency team may consider MRI of the spine for these symptoms.");
  }
  if (symptoms.majorTrauma === "YES") {
    const area = input.bodyRegion;
    const candidates = regionOptions[area.region].length > 0 ? regionOptions[area.region] : ["XRAY", "CT"] as const;
    for (const modality of candidates.slice(0, 3)) {
      push(modality, area, "The emergency team decides whether imaging is needed and which examination is appropriate.");
    }
  }
  if (symptoms.suddenSevereScrotalPain === "YES") {
    push("ULTRASOUND", pelvisArea, "A pelvic ultrasound may be considered by the emergency team.");
  }
  if (symptoms.possibleSepsisSigns === "YES") {
    const area = input.bodyRegion;
    const candidates = regionOptions[area.region].length > 0 ? regionOptions[area.region] : ["CT"] as const;
    for (const modality of candidates.slice(0, 3)) {
      push(modality, area, "The emergency team decides whether imaging is needed for the reported area.");
    }
  }
  if (input.regionFollowUps.headSeizure === "YES") {
    push("CT", headArea, "The emergency team may consider a CT scan of the head.");
  }
  return results.slice(0, 3);
}

function makeResult(input: AssessmentEngineInput, trace: readonly RuleTraceEntry[]): AssessmentResult {
  const flags = makeSafetyFlags(input);
  const base = baseOptions(input);
  const blocks = blockedReasons(input);
  const options = base
    .filter((modality) => blocks[modality] === undefined)
    .map((modality, index) => ({
      modality,
      rank: index + 1,
      examination: examinationLabel(modality, input.bodyRegion),
      clinicalReview: CLINICAL_REVIEW_PENDING,
      usesIonizingRadiation: modality === "XRAY" || modality === "CT",
      reason: modalityReasons[modality],
    }));
  const whyNot = allModalities
    .filter((modality) => !options.some((option) => option.modality === modality))
    .map((modality) => ({
      modality,
      reason: blocks[modality] ?? "The pending region rules do not list this scan as an option for these answers.",
      level: blocks[modality] ? "BLOCK" as const : "INFO" as const,
    }));
  const prepChecklists = options.map((option) => ({ modality: option.modality, items: prepItems[option.modality] }));
  const hasPendingAppliedRule = trace.some((entry) => entry.state === "APPLIED" && entry.clinicalReview === "pending");
  const reviewNeeded = needsClinicianReview(input, flags) || hasPendingAppliedRule;
  const status = resolveOutcome(options.length, reviewNeeded);

  return {
    status,
    ruleVersionId: TRIAGE_RULESET_VERSION,
    ruleTrace: trace,
    options,
    whyNot,
    safetyFlags: flags,
    prepChecklists,
    message: assessmentMessageForOutcome(status),
    displayMessage: assessmentDisplayMessage(status, options.length),
  };
}

export function assessEmergencyCheck(input: unknown): boolean {
  const parsed = emergencyCheckProgressSchema.safeParse(input);
  if (!parsed.success) throw new AppError("INVALID_EMERGENCY_CHECK", "Emergency answers are invalid.");
  return Object.values(parsed.data).some((answer) => answer === "YES");
}

export function assess(input: AssessmentEngineInput): AssessmentResult {
  const parsed = assessmentEngineInputSchema.safeParse(input);
  if (!parsed.success) throw new AppError("INVALID_ASSESSMENT_INPUT", "Assessment input is invalid.");
  const data = parsed.data;
  const initialEmergency = hasInitialEmergencyFlag(data.emergencyCheck);
  const followUpEmergency = hasFollowUpEmergencyFlag(data);
  if (initialEmergency || followUpEmergency) {
    const detail = initialEmergency
      ? "A yes answer was given in the emergency check."
      : "A region-specific emergency answer was given.";
    const trace = [
      makeTrace("emergency-red-flags", "APPLIED", detail),
      ...makeSkippedTrace("Not evaluated after the emergency stop."),
      makeTrace("emergency-indicative-imaging", "APPLIED", "An information-only list is included below the urgent instruction; the emergency team decides what is needed."),
    ];
    return emergencyResult(detail, trace, makeIndicativeExaminations(data));
  }

  const trace = [
    makeTrace("emergency-red-flags", "NOT_MATCHED", "No emergency red flag was reported."),
    ...makeBaseTrace(data),
  ];
  return makeResult(data, trace);
}
