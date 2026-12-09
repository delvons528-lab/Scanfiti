import {
  ASSESSMENT_CONSENT_VERSION,
  type AssessmentInput,
  type BodyRegion,
  type BodySubregion,
  type EmergencyFlag,
  type RegionFollowUps,
  type SafetyScreen,
  type Answer,
} from "@scanfiti/shared";

export const ASSESSMENT_SESSION_KEY = "scanfiti-assessment-progress-v4";

export const emergencyQuestions = [
  { key: "worstHeadacheOrLossOfConsciousness", label: "Sudden, extremely severe headache or loss of consciousness" },
  { key: "chestPainWithBreathlessnessOrSweating", label: "Chest pain with breathlessness or sweating" },
  { key: "coughingBlood", label: "Coughing blood" },
  { key: "rigidAbdomenOrVomitingBlood", label: "A rigid abdomen or vomiting blood" },
  { key: "newLegWeaknessOrBladderBowelChange", label: "New leg weakness or loss of bladder or bowel control" },
  { key: "majorTrauma", label: "Major injury or trauma" },
  { key: "suddenSevereScrotalPain", label: "Sudden, severe scrotal or testicular pain" },
  { key: "possibleSepsisSigns", label: "Possible sepsis signs, such as very fast breathing, new confusion, or pale, blotchy or blue skin" },
] as const satisfies readonly { key: EmergencyFlag; label: string }[];

export const safetyQuestions = [
  { key: "pacemakerOrIcd", group: "mri-safety", label: "Do you have a pacemaker or implanted defibrillator (ICD)?" },
  { key: "cochlearImplant", group: "mri-safety", label: "Do you have a cochlear implant?" },
  { key: "aneurysmClip", group: "mri-safety", label: "Do you have an aneurysm clip?" },
  { key: "neurostimulator", group: "mri-safety", label: "Do you have a neurostimulator?" },
  { key: "insulinPump", group: "mri-safety", label: "Do you use an insulin pump?" },
  { key: "otherImplant", group: "mri-safety", label: "Do you have another implant or implanted device?" },
  { key: "metalFragmentsOrShrapnel", group: "mri-safety", label: "Could you have metal fragments or shrapnel in your body, including near your eyes?" },
  { key: "claustrophobia", group: "mri-safety", label: "Do enclosed spaces feel difficult for you?" },
  { key: "kidneyDiseaseOrDialysis", group: "ct-contrast", label: "Do you have kidney disease or receive dialysis?" },
  { key: "diabetes", group: "ct-contrast", label: "Do you have diabetes?" },
  { key: "contrastAllergy", group: "ct-contrast", label: "Have you had a reaction to imaging contrast before?" },
  { key: "metforminUse", group: "ct-contrast", label: "Do you take metformin?" },
  { key: "thyroidDisease", group: "ct-contrast", label: "Do you have thyroid disease?" },
  { key: "breastfeeding", group: "imaging-team", label: "Are you breastfeeding?" },
] as const satisfies readonly { key: keyof SafetyScreen; group: "mri-safety" | "ct-contrast" | "imaging-team"; label: string }[];

export const bodyRegions: readonly { key: BodyRegion; label: string }[] = [
  { key: "HEAD", label: "Head" },
  { key: "NECK", label: "Neck" },
  { key: "CHEST", label: "Chest" },
  { key: "ABDOMEN", label: "Abdomen" },
  { key: "PELVIS", label: "Pelvis" },
  { key: "BACK", label: "Back or spine" },
  { key: "UPPER_LIMB", label: "Shoulder, arm, wrist or hand" },
  { key: "LOWER_LIMB", label: "Hip, leg, ankle or foot" },
  { key: "OTHER", label: "Another area" },
];

export const bodySubregions: Record<BodyRegion, readonly { key: BodySubregion; label: string }[]> = {
  HEAD: [
    { key: "GENERAL", label: "General head area" }, { key: "HEAD_FRONT", label: "Front of head" },
    { key: "HEAD_BACK", label: "Back of head" }, { key: "EYE", label: "Eye area" },
    { key: "EAR", label: "Ear area" }, { key: "JAW", label: "Jaw" }, { key: "OTHER", label: "Another part" },
  ],
  NECK: [
    { key: "GENERAL", label: "General neck area" }, { key: "NECK_FRONT", label: "Front of neck" },
    { key: "NECK_BACK", label: "Back of neck" }, { key: "OTHER", label: "Another part" },
  ],
  CHEST: [
    { key: "GENERAL", label: "General chest area" }, { key: "CHEST_CENTER", label: "Centre of chest" },
    { key: "CHEST_LEFT", label: "Left side of chest" }, { key: "CHEST_RIGHT", label: "Right side of chest" },
  ],
  ABDOMEN: [
    { key: "GENERAL", label: "General abdomen" }, { key: "UPPER_ABDOMEN_RIGHT", label: "Upper right abdomen" },
    { key: "UPPER_ABDOMEN_MIDDLE", label: "Upper middle abdomen" }, { key: "UPPER_ABDOMEN_LEFT", label: "Upper left abdomen" },
    { key: "LOWER_ABDOMEN_RIGHT", label: "Lower right abdomen" }, { key: "LOWER_ABDOMEN_MIDDLE", label: "Lower middle abdomen" },
    { key: "LOWER_ABDOMEN_LEFT", label: "Lower left abdomen" },
  ],
  PELVIS: [
    { key: "PELVIS_GENERAL", label: "Pelvis" }, { key: "GENERAL", label: "General pelvic area" }, { key: "OTHER", label: "Another part" },
  ],
  BACK: [
    { key: "GENERAL", label: "General back area" }, { key: "UPPER_BACK", label: "Upper back" },
    { key: "LOWER_BACK", label: "Lower back" }, { key: "SPINE", label: "Along the spine" },
  ],
  UPPER_LIMB: [
    { key: "SHOULDER", label: "Shoulder" }, { key: "UPPER_ARM", label: "Upper arm" },
    { key: "ELBOW", label: "Elbow" }, { key: "FOREARM", label: "Forearm" },
    { key: "WRIST", label: "Wrist" }, { key: "HAND", label: "Hand" }, { key: "GENERAL", label: "General area" },
  ],
  LOWER_LIMB: [
    { key: "HIP", label: "Hip" }, { key: "THIGH", label: "Thigh" }, { key: "KNEE", label: "Knee" },
    { key: "LOWER_LEG", label: "Lower leg" }, { key: "ANKLE", label: "Ankle" },
    { key: "FOOT", label: "Foot" }, { key: "GENERAL", label: "General area" },
  ],
  OTHER: [{ key: "OTHER", label: "Another area" }, { key: "GENERAL", label: "General area" }],
};

export const followUpQuestions: Partial<Record<BodyRegion, readonly { key: keyof RegionFollowUps; label: string }[]>> = {
  HEAD: [
    { key: "headVisionChange", label: "Have you had a new change in vision?" },
    { key: "headSeizure", label: "Have you had a seizure now or recently?" },
  ],
  BACK: [
    { key: "spineLegWeakness", label: "Do you have new weakness in either leg?" },
    { key: "spineNumbness", label: "Do you have numbness or tingling in either leg?" },
    { key: "spineBladderBowelChange", label: "Have you lost control of your bladder or bowel, or had a new change in control?" },
  ],
  UPPER_LIMB: [
    { key: "musculoskeletalVisibleDeformity", label: "Is there a visible change in shape or deformity?" },
  ],
  LOWER_LIMB: [
    { key: "musculoskeletalCanBearWeight", label: "Can you put weight on the affected leg?" },
    { key: "musculoskeletalVisibleDeformity", label: "Is there a visible change in shape or deformity?" },
  ],
};

export const symptomCharacters = [
  ["SHARP", "Sharp"], ["DULL", "Dull"], ["ACHING", "Aching"], ["BURNING", "Burning"],
  ["CRAMPING", "Cramping"], ["THROBBING", "Throbbing"], ["TIGHT", "Tight"],
  ["NUMBNESS", "Numbness"], ["TINGLING", "Tingling"], ["OTHER", "Another feeling"], ["NOT_SURE", "Not sure"],
] as const;

export const symptomFactors = [
  ["MOVEMENT", "Movement"], ["REST", "Rest"], ["POSITION", "A position"], ["TOUCH", "Touch"],
  ["EATING", "Eating"], ["COUGHING", "Coughing"], ["EXERTION", "Physical effort"], ["MEDICINE", "Medicine"],
  ["OTHER", "Something else"], ["NONE", "Nothing noticed"], ["NOT_SURE", "Not sure"],
] as const;

export interface AssessmentDraft {
  emergencyCheck: Partial<Record<EmergencyFlag, AssessmentInput["emergencyCheck"][EmergencyFlag]>>;
  warningSelection?: "SIGNS" | "NONE" | "NOT_SURE";
  warningHistoryAnswer?: Answer;
  consentAccepted: boolean;
  consentToken: string | null;
  profile: {
    subject?: AssessmentInput["profile"]["subject"];
    ageYears?: AssessmentInput["profile"]["ageYears"];
    sex?: AssessmentInput["profile"]["sex"];
    pregnancy?: AssessmentInput["profile"]["pregnancy"];
    guardianConsent?: boolean;
  };
  mapView: "FRONT" | "BACK";
  bodyRegion?: AssessmentInput["bodyRegion"];
  symptomInterview: {
    onset?: AssessmentInput["symptomInterview"]["onset"];
    duration?: AssessmentInput["symptomInterview"]["duration"];
    durationRange?: "UNDER_3_DAYS" | "THREE_DAYS_TO_TWO_WEEKS" | "TWO_TO_SIX_WEEKS" | "OVER_SIX_WEEKS";
    severity?: AssessmentInput["symptomInterview"]["severity"];
    character: AssessmentInput["symptomInterview"]["character"];
    betterBy: AssessmentInput["symptomInterview"]["betterBy"];
    worseBy: AssessmentInput["symptomInterview"]["worseBy"];
    cancerHistory?: Answer;
    chiefComplaint: string;
  };
  regionFollowUps: Partial<Record<keyof RegionFollowUps, Answer>>;
  safetyScreen: Partial<Record<keyof SafetyScreen, Answer>>;
  previousImaging: Partial<AssessmentInput["previousImaging"]>;
}

export type AssessmentStepId =
  | "emergency" | "consent" | "subject" | "age" | "guardian-consent" | "sex" | "pregnancy"
  | "body-region" | "body-subregion" | "onset" | "duration" | "severity" | "character"
  | "better-by" | "worse-by" | "cancer-history" | "chief-complaint" | "previous-imaging"
  | "previous-imaging-type" | "previous-imaging-date" | "previous-imaging-report" | "review"
  | `followup:${keyof RegionFollowUps}` | `safety:${keyof SafetyScreen}`;

export type AssessmentScreenId =
  | "warning" | "consent" | "subject" | "age" | "guardian-consent" | "sex" | "pregnancy"
  | "breastfeeding" | "body-region" | "onset" | "duration" | "severity" | "safety"
  | "previous-imaging" | "previous-imaging-type" | "note"
  | `followup:${keyof RegionFollowUps}`;

export function createInitialAssessmentDraft(): AssessmentDraft {
  return {
    emergencyCheck: {},
    warningSelection: undefined,
    warningHistoryAnswer: undefined,
    consentAccepted: false,
    consentToken: null,
    profile: {},
    mapView: "FRONT",
    symptomInterview: { character: [], betterBy: [], worseBy: [], chiefComplaint: "" },
    regionFollowUps: {},
    safetyScreen: {},
    previousImaging: {},
  };
}

export function getAssessmentScreens(draft: AssessmentDraft): AssessmentScreenId[] {
  const screens: AssessmentScreenId[] = ["warning", "consent", "subject", "age"];
  if (typeof draft.profile.ageYears === "number" && draft.profile.ageYears < 16) screens.push("guardian-consent");
  screens.push("sex");
  if (pregnancyQuestionApplies(draft.profile)) screens.push("pregnancy", "breastfeeding");
  screens.push("body-region", "onset", "duration", "severity");
  for (const followUp of followUpQuestions[draft.bodyRegion?.region ?? "OTHER"] ?? []) {
    screens.push(`followup:${followUp.key}`);
  }
  screens.push("safety", "previous-imaging");
  if (draft.previousImaging.hasPreviousImaging === "YES") screens.push("previous-imaging-type");
  screens.push("note");
  return screens;
}

export function canContinueFromScreen(screen: AssessmentScreenId, draft: AssessmentDraft): boolean {
  if (screen === "warning") {
    if (!draft.warningSelection) return false;
    const hasCurrentSign = emergencyQuestions.some(({ key }) => draft.emergencyCheck[key] === "YES");
    return (!hasCurrentSign && draft.warningSelection !== "NONE") || Boolean(draft.warningHistoryAnswer);
  }
  if (screen === "consent") return draft.consentAccepted;
  if (screen === "subject") return Boolean(draft.profile.subject);
  if (screen === "age") return draft.profile.ageYears === "NOT_SURE"
    || (typeof draft.profile.ageYears === "number" && Number.isInteger(draft.profile.ageYears) && draft.profile.ageYears >= 0 && draft.profile.ageYears <= 120);
  if (screen === "guardian-consent") return draft.profile.guardianConsent === true;
  if (screen === "sex") return Boolean(draft.profile.sex);
  if (screen === "pregnancy") return Boolean(draft.profile.pregnancy && draft.profile.pregnancy !== "NOT_APPLICABLE");
  if (screen === "breastfeeding") return Boolean(draft.safetyScreen.breastfeeding);
  if (screen === "body-region") return Boolean(draft.bodyRegion?.region && draft.bodyRegion.subregion);
  if (screen === "onset") return Boolean(draft.symptomInterview.onset);
  if (screen === "duration") return Boolean(draft.symptomInterview.duration);
  if (screen === "severity") return draft.symptomInterview.severity !== undefined;
  if (screen === "safety") return safetyQuestions.every(({ key }) => draft.safetyScreen[key] !== undefined);
  if (screen === "previous-imaging") return Boolean(draft.previousImaging.hasPreviousImaging);
  if (screen === "previous-imaging-type") return Boolean(draft.previousImaging.type && draft.previousImaging.type !== "NOT_APPLICABLE");
  if (screen === "note") return true;
  if (screen.startsWith("followup:")) return Boolean(draft.regionFollowUps[screen.slice("followup:".length) as keyof RegionFollowUps]);
  return false;
}

export function pregnancyQuestionApplies(profile: AssessmentDraft["profile"]): boolean {
  return profile.sex === "FEMALE"
    && typeof profile.ageYears === "number"
    && profile.ageYears >= 10
    && profile.ageYears <= 55;
}

export function getAssessmentSteps(draft: AssessmentDraft): AssessmentStepId[] {
  const steps: AssessmentStepId[] = ["emergency", "consent", "subject", "age"];
  if (typeof draft.profile.ageYears === "number" && draft.profile.ageYears < 16) steps.push("guardian-consent");
  steps.push("sex");
  if (pregnancyQuestionApplies(draft.profile)) steps.push("pregnancy");
  steps.push("body-region", "body-subregion", "onset", "duration", "severity", "character", "better-by", "worse-by");
  for (const followUp of followUpQuestions[draft.bodyRegion?.region ?? "OTHER"] ?? []) steps.push(`followup:${followUp.key}`);
  steps.push("cancer-history", "chief-complaint");
  for (const question of safetyQuestions) steps.push(`safety:${question.key}`);
  steps.push("previous-imaging");
  if (draft.previousImaging.hasPreviousImaging === "YES") {
    steps.push("previous-imaging-type", "previous-imaging-date", "previous-imaging-report");
  }
  steps.push("review");
  return steps;
}

export function getAssessmentStepGroups(draft: AssessmentDraft): AssessmentStepId[][] {
  const steps = getAssessmentSteps(draft);
  const select = (matches: (step: AssessmentStepId) => boolean) => steps.filter(matches);
  return [
    select((step) => step === "emergency"),
    select((step) => step === "consent" || step === "subject"),
    select((step) => step === "age" || step === "guardian-consent" || step === "sex" || step === "pregnancy"),
    select((step) => step === "body-region" || step === "body-subregion"),
    select((step) => step === "onset" || step === "duration" || step === "severity"),
    select((step) => step === "character" || step === "better-by" || step === "worse-by"),
    select((step) => step.startsWith("followup:") || step === "cancer-history" || step === "chief-complaint"),
    select((step) => step.startsWith("safety:") && safetyQuestions.find((question) => `safety:${question.key}` === step)?.group === "mri-safety"),
    select((step) => step.startsWith("safety:") && safetyQuestions.find((question) => `safety:${question.key}` === step)?.group !== "mri-safety"),
    select((step) => step.startsWith("previous-imaging") || step === "review"),
  ];
}

export function canContinueFromStep(step: AssessmentStepId, draft: AssessmentDraft): boolean {
  if (step === "emergency") return emergencyQuestions.every(({ key }) => draft.emergencyCheck[key] !== undefined);
  if (step === "consent") return draft.consentAccepted;
  if (step === "subject") return Boolean(draft.profile.subject);
  if (step === "age") return draft.profile.ageYears === "NOT_SURE"
    || (typeof draft.profile.ageYears === "number" && Number.isInteger(draft.profile.ageYears) && draft.profile.ageYears >= 0 && draft.profile.ageYears <= 120);
  if (step === "guardian-consent") return draft.profile.guardianConsent === true;
  if (step === "sex") return Boolean(draft.profile.sex);
  if (step === "pregnancy") return Boolean(draft.profile.pregnancy && draft.profile.pregnancy !== "NOT_APPLICABLE");
  if (step === "body-region") return Boolean(draft.bodyRegion?.region);
  if (step === "body-subregion") return Boolean(draft.bodyRegion?.subregion);
  if (step === "onset") return Boolean(draft.symptomInterview.onset);
  if (step === "duration") return Boolean(draft.symptomInterview.duration);
  if (step === "severity") return draft.symptomInterview.severity !== undefined;
  if (step === "character") return draft.symptomInterview.character.length > 0;
  if (step === "better-by") return draft.symptomInterview.betterBy.length > 0;
  if (step === "worse-by") return draft.symptomInterview.worseBy.length > 0;
  if (step === "cancer-history") return Boolean(draft.symptomInterview.cancerHistory);
  if (step === "chief-complaint" || step === "review") return true;
  if (step === "previous-imaging") return Boolean(draft.previousImaging.hasPreviousImaging);
  if (step === "previous-imaging-type") return Boolean(draft.previousImaging.type && draft.previousImaging.type !== "NOT_APPLICABLE");
  if (step === "previous-imaging-date") return Boolean(draft.previousImaging.approxDate && draft.previousImaging.approxDate !== "NOT_APPLICABLE");
  if (step === "previous-imaging-report") return Boolean(draft.previousImaging.reportExists && draft.previousImaging.reportExists !== "NOT_APPLICABLE");
  if (step.startsWith("followup:")) return Boolean(draft.regionFollowUps[step.slice("followup:".length) as keyof RegionFollowUps]);
  if (step.startsWith("safety:")) return Boolean(draft.safetyScreen[step.slice("safety:".length) as keyof SafetyScreen]);
  return false;
}

export function createAssessmentInput(draft: AssessmentDraft): AssessmentInput {
  const profile = draft.profile;
  const region = draft.bodyRegion;
  const prior = draft.previousImaging;
  if (!profile.subject || profile.ageYears === undefined || !profile.sex || !region || !draft.symptomInterview.onset || !draft.symptomInterview.duration || draft.symptomInterview.severity === undefined || !draft.consentToken) {
    throw new Error("The assessment is incomplete.");
  }

  const pregnancy = pregnancyQuestionApplies(profile) ? profile.pregnancy : "NOT_APPLICABLE";
  if (!pregnancy) throw new Error("Pregnancy status is incomplete.");
  const hasPreviousImaging = prior.hasPreviousImaging;
  if (!hasPreviousImaging) throw new Error("Previous imaging status is incomplete.");
  const previousImaging: AssessmentInput["previousImaging"] = hasPreviousImaging === "YES"
    ? {
      hasPreviousImaging,
      type: prior.type && prior.type !== "NOT_APPLICABLE" ? prior.type : "OTHER",
      approxDate: prior.approxDate && prior.approxDate !== "NOT_APPLICABLE" ? prior.approxDate : "NOT_SURE",
      reportExists: prior.reportExists && prior.reportExists !== "NOT_APPLICABLE" ? prior.reportExists : "NOT_SURE",
    }
    : { hasPreviousImaging, type: "NOT_APPLICABLE", approxDate: "NOT_APPLICABLE", reportExists: "NOT_APPLICABLE" };

  const emergencyCheck = Object.fromEntries(emergencyQuestions.map(({ key }) => [key, draft.emergencyCheck[key] ?? "NO"])) as AssessmentInput["emergencyCheck"];
  const regionFollowUps = Object.fromEntries(followUpKeys.map((key) => [key, draft.regionFollowUps[key] ?? "NOT_ASKED"])) as RegionFollowUps;
  const safetyScreen = Object.fromEntries(safetyQuestions.map(({ key }) => [key, draft.safetyScreen[key] ?? "NOT_SURE"])) as SafetyScreen;

  return {
    emergencyCheck,
    profile: {
      subject: profile.subject,
      ageYears: profile.ageYears,
      sex: profile.sex,
      pregnancy,
      guardianConsent: profile.guardianConsent ?? false,
    },
    bodyRegion: region,
    symptomInterview: {
      onset: draft.symptomInterview.onset,
      duration: draft.symptomInterview.duration,
      severity: draft.symptomInterview.severity,
      character: draft.symptomInterview.character.length ? draft.symptomInterview.character : ["NOT_SURE"],
      betterBy: draft.symptomInterview.betterBy.length ? draft.symptomInterview.betterBy : ["NOT_SURE"],
      worseBy: draft.symptomInterview.worseBy.length ? draft.symptomInterview.worseBy : ["NOT_SURE"],
      cancerHistory: draft.symptomInterview.cancerHistory ?? "NOT_SURE",
      ...(draft.symptomInterview.chiefComplaint.trim() ? { chiefComplaint: draft.symptomInterview.chiefComplaint.trim().slice(0, 500) } : {}),
    },
    regionFollowUps,
    safetyScreen,
    previousImaging,
    consent: { accepted: true, version: ASSESSMENT_CONSENT_VERSION },
  };
}

type StringEnum = readonly string[];
function isOneOf<T extends StringEnum>(value: unknown, values: T): value is T[number] {
  return typeof value === "string" && values.includes(value);
}

const subjectValues = ["ME", "MY_CHILD", "SOMEONE_ELSE"] as const;
const sexValues = ["FEMALE", "MALE", "INTERSEX", "NOT_SURE", "PREFER_NOT_TO_SAY"] as const;
const pregnancyValues = ["YES", "NO", "NOT_SURE", "NOT_APPLICABLE"] as const;
const ageNotSure = "NOT_SURE" as const;
const regionValues: readonly BodyRegion[] = ["HEAD", "NECK", "CHEST", "ABDOMEN", "PELVIS", "BACK", "UPPER_LIMB", "LOWER_LIMB", "OTHER"];
const subregionExtraValues = ["NOT_SURE"] as const;
const sideValues = ["LEFT", "RIGHT", "BOTH", "MIDLINE", "NOT_SURE"] as const;
const viewValues = ["FRONT", "BACK", "NOT_SURE"] as const;
const onsetValues = ["SUDDEN", "GRADUAL", "AFTER_INJURY", "NOT_SURE"] as const;
const durationValues = ["LESS_THAN_ONE_DAY", "ONE_TO_THREE_DAYS", "FOUR_TO_SEVEN_DAYS", "ONE_TO_FOUR_WEEKS", "MORE_THAN_FOUR_WEEKS", "NOT_SURE"] as const;
const severityValues = ["NOT_SURE"] as const;
const characterValues = ["SHARP", "DULL", "ACHING", "BURNING", "CRAMPING", "THROBBING", "TIGHT", "NUMBNESS", "TINGLING", "OTHER", "NOT_SURE"] as const;
const factorValues = ["MOVEMENT", "REST", "POSITION", "TOUCH", "EATING", "COUGHING", "EXERTION", "MEDICINE", "OTHER", "NONE", "NOT_SURE"] as const;
const answerValues = ["YES", "NO", "NOT_SURE"] as const;
const emergencyAnswerValues = ["YES", "NO", "PAST", "NOT_SURE"] as const;
const previousTypeValues = ["XRAY", "ULTRASOUND", "CT", "MRI", "OTHER", "NOT_APPLICABLE"] as const;
const previousDateValues = ["WITHIN_ONE_MONTH", "ONE_TO_SIX_MONTHS", "SIX_TO_TWELVE_MONTHS", "OVER_ONE_YEAR", "NOT_SURE", "NOT_APPLICABLE"] as const;
const previousReportValues = ["YES", "NO", "NOT_SURE", "NOT_APPLICABLE"] as const;
const followUpKeys: readonly (keyof RegionFollowUps)[] = [
  "headVisionChange", "headSeizure", "spineLegWeakness", "spineNumbness", "spineBladderBowelChange",
  "musculoskeletalCanBearWeight", "musculoskeletalVisibleDeformity",
];

export function normalizeAssessmentDraft(value: unknown): AssessmentDraft {
  const draft = createInitialAssessmentDraft();
  if (typeof value !== "object" || value === null) return draft;
  const raw = value as Record<string, unknown>;
  const rawEmergency = raw.emergencyCheck;
  if (typeof rawEmergency === "object" && rawEmergency !== null) {
    for (const { key } of emergencyQuestions) {
      const answer = (rawEmergency as Record<string, unknown>)[key];
      if (isOneOf(answer, emergencyAnswerValues)) draft.emergencyCheck[key] = answer;
    }
  }
  if (raw.warningSelection === "SIGNS" || raw.warningSelection === "NONE" || raw.warningSelection === "NOT_SURE") draft.warningSelection = raw.warningSelection;
  if (isOneOf(raw.warningHistoryAnswer, answerValues)) draft.warningHistoryAnswer = raw.warningHistoryAnswer;
  draft.consentAccepted = raw.consentAccepted === true;
  draft.consentToken = typeof raw.consentToken === "string" && raw.consentToken.length <= 2_000 ? raw.consentToken : null;

  const profile = raw.profile;
  if (typeof profile === "object" && profile !== null) {
    const data = profile as Record<string, unknown>;
    if (isOneOf(data.subject, subjectValues)) draft.profile.subject = data.subject;
    if ((typeof data.ageYears === "number" && Number.isInteger(data.ageYears) && data.ageYears >= 0 && data.ageYears <= 120) || data.ageYears === ageNotSure) draft.profile.ageYears = data.ageYears as AssessmentInput["profile"]["ageYears"];
    if (isOneOf(data.sex, sexValues)) draft.profile.sex = data.sex;
    if (isOneOf(data.pregnancy, pregnancyValues)) draft.profile.pregnancy = data.pregnancy;
    if (typeof data.guardianConsent === "boolean") draft.profile.guardianConsent = data.guardianConsent;
  }

  const bodyRegion = raw.bodyRegion;
  if (raw.mapView === "FRONT" || raw.mapView === "BACK") draft.mapView = raw.mapView;
  if (typeof bodyRegion === "object" && bodyRegion !== null) {
    const data = bodyRegion as Record<string, unknown>;
    const region = isOneOf(data.region, regionValues) ? data.region : undefined;
    const subregionValues = region ? [...bodySubregions[region].map((item) => item.key), ...subregionExtraValues] : [];
    if (region && isOneOf(data.subregion, subregionValues) && isOneOf(data.side, sideValues) && isOneOf(data.view, viewValues)) {
      draft.bodyRegion = { region, subregion: data.subregion, side: data.side, view: data.view } as AssessmentDraft["bodyRegion"];
    }
  }

  const symptoms = raw.symptomInterview;
  if (typeof symptoms === "object" && symptoms !== null) {
    const data = symptoms as Record<string, unknown>;
    if (isOneOf(data.onset, onsetValues)) draft.symptomInterview.onset = data.onset;
    if (isOneOf(data.duration, durationValues)) draft.symptomInterview.duration = data.duration;
    if (isOneOf(data.durationRange, ["UNDER_3_DAYS", "THREE_DAYS_TO_TWO_WEEKS", "TWO_TO_SIX_WEEKS", "OVER_SIX_WEEKS"] as const)) draft.symptomInterview.durationRange = data.durationRange;
    if ((typeof data.severity === "number" && Number.isInteger(data.severity) && data.severity >= 1 && data.severity <= 10) || isOneOf(data.severity, severityValues)) draft.symptomInterview.severity = data.severity as AssessmentInput["symptomInterview"]["severity"];
    if (Array.isArray(data.character)) draft.symptomInterview.character = data.character.filter((item): item is AssessmentInput["symptomInterview"]["character"][number] => isOneOf(item, characterValues));
    if (Array.isArray(data.betterBy)) draft.symptomInterview.betterBy = data.betterBy.filter((item): item is AssessmentInput["symptomInterview"]["betterBy"][number] => isOneOf(item, factorValues));
    if (Array.isArray(data.worseBy)) draft.symptomInterview.worseBy = data.worseBy.filter((item): item is AssessmentInput["symptomInterview"]["worseBy"][number] => isOneOf(item, factorValues));
    if (isOneOf(data.cancerHistory, answerValues)) draft.symptomInterview.cancerHistory = data.cancerHistory;
    if (typeof data.chiefComplaint === "string") draft.symptomInterview.chiefComplaint = data.chiefComplaint.slice(0, 500);
  }

  const followUps = raw.regionFollowUps;
  if (typeof followUps === "object" && followUps !== null) {
    for (const key of followUpKeys) {
      const answer = (followUps as Record<string, unknown>)[key];
      if (isOneOf(answer, answerValues)) draft.regionFollowUps[key] = answer;
    }
  }
  const safety = raw.safetyScreen;
  if (typeof safety === "object" && safety !== null) {
    for (const { key } of safetyQuestions) {
      const answer = (safety as Record<string, unknown>)[key];
      if (isOneOf(answer, answerValues)) draft.safetyScreen[key] = answer;
    }
  }
  const previous = raw.previousImaging;
  if (typeof previous === "object" && previous !== null) {
    const data = previous as Record<string, unknown>;
    if (isOneOf(data.hasPreviousImaging, answerValues)) draft.previousImaging.hasPreviousImaging = data.hasPreviousImaging;
    if (isOneOf(data.type, previousTypeValues)) draft.previousImaging.type = data.type;
    if (isOneOf(data.approxDate, previousDateValues)) draft.previousImaging.approxDate = data.approxDate;
    if (isOneOf(data.reportExists, previousReportValues)) draft.previousImaging.reportExists = data.reportExists;
  }
  return draft;
}

export function answerIsNotSure(value: unknown): boolean {
  return value === "NOT_SURE";
}
