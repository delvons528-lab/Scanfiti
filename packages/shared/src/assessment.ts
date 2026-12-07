import { z } from "zod";

export const ASSESSMENT_CONSENT_VERSION = "assessment-consent-2026-12-v1" as const;

export const answerSchema = z.enum(["YES", "NO", "NOT_SURE"]);
export type Answer = z.infer<typeof answerSchema>;

export const emergencyCheckSchema = z.object({
  worstHeadacheOrLossOfConsciousness: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  chestPainWithBreathlessnessOrSweating: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  coughingBlood: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  rigidAbdomenOrVomitingBlood: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  newLegWeaknessOrBladderBowelChange: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  majorTrauma: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  suddenSevereScrotalPain: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
  possibleSepsisSigns: z.enum(["YES", "NO", "PAST", "NOT_SURE"]),
}).strict();

export const emergencyCheckProgressSchema = emergencyCheckSchema.partial().strict();

export type EmergencyCheck = z.infer<typeof emergencyCheckSchema>;
export type EmergencyFlag = keyof EmergencyCheck;

export const assessmentSubjectSchema = z.enum(["ME", "MY_CHILD", "SOMEONE_ELSE"]);
export const assessmentSexSchema = z.enum(["FEMALE", "MALE", "INTERSEX", "NOT_SURE", "PREFER_NOT_TO_SAY"]);
export const pregnancyStatusSchema = z.enum(["YES", "NO", "NOT_SURE", "NOT_APPLICABLE"]);
export const assessmentAgeSchema = z.union([z.number().int().min(0).max(120), z.literal("NOT_SURE")]);

export const assessmentProfileSchema = z.object({
  subject: assessmentSubjectSchema,
  ageYears: assessmentAgeSchema,
  sex: assessmentSexSchema,
  pregnancy: pregnancyStatusSchema,
  guardianConsent: z.boolean(),
}).strict().superRefine((profile, context) => {
  const pregnancyQuestionApplies = profile.sex === "FEMALE"
    && typeof profile.ageYears === "number"
    && profile.ageYears >= 10
    && profile.ageYears <= 55;

  if (pregnancyQuestionApplies && profile.pregnancy === "NOT_APPLICABLE") {
    context.addIssue({ code: "custom", path: ["pregnancy"], message: "Answer the pregnancy question." });
  }
  if (!pregnancyQuestionApplies && profile.pregnancy !== "NOT_APPLICABLE") {
    context.addIssue({ code: "custom", path: ["pregnancy"], message: "Pregnancy status only applies to females aged 10–55." });
  }
  if (typeof profile.ageYears === "number" && profile.ageYears < 16 && !profile.guardianConsent) {
    context.addIssue({ code: "custom", path: ["guardianConsent"], message: "A parent or guardian must confirm consent for a person under 16." });
  }
});

export const bodyRegionSchema = z.enum([
  "HEAD",
  "NECK",
  "CHEST",
  "ABDOMEN",
  "PELVIS",
  "BACK",
  "UPPER_LIMB",
  "LOWER_LIMB",
  "OTHER",
]);

export const bodySubregionSchema = z.enum([
  "GENERAL",
  "HEAD_FRONT",
  "HEAD_BACK",
  "EYE",
  "EAR",
  "JAW",
  "NECK_FRONT",
  "NECK_BACK",
  "CHEST_CENTER",
  "CHEST_LEFT",
  "CHEST_RIGHT",
  "UPPER_ABDOMEN_RIGHT",
  "UPPER_ABDOMEN_MIDDLE",
  "UPPER_ABDOMEN_LEFT",
  "LOWER_ABDOMEN_RIGHT",
  "LOWER_ABDOMEN_MIDDLE",
  "LOWER_ABDOMEN_LEFT",
  "PELVIS_GENERAL",
  "UPPER_BACK",
  "LOWER_BACK",
  "SPINE",
  "SHOULDER",
  "UPPER_ARM",
  "ELBOW",
  "FOREARM",
  "WRIST",
  "HAND",
  "HIP",
  "THIGH",
  "KNEE",
  "LOWER_LEG",
  "ANKLE",
  "FOOT",
  "NOT_SURE",
  "OTHER",
]);

export const bodySideSchema = z.enum(["LEFT", "RIGHT", "BOTH", "MIDLINE", "NOT_SURE"]);
export const bodyViewSchema = z.enum(["FRONT", "BACK", "NOT_SURE"]);
export type BodySide = z.infer<typeof bodySideSchema>;
export type BodyView = z.infer<typeof bodyViewSchema>;

export const bodyRegionInputSchema = z.object({
  region: bodyRegionSchema,
  subregion: bodySubregionSchema,
  side: bodySideSchema,
  view: bodyViewSchema,
}).strict();

export const symptomOnsetSchema = z.enum(["SUDDEN", "GRADUAL", "AFTER_INJURY", "NOT_SURE"]);
export const symptomDurationSchema = z.enum([
  "LESS_THAN_ONE_DAY",
  "ONE_TO_THREE_DAYS",
  "FOUR_TO_SEVEN_DAYS",
  "ONE_TO_FOUR_WEEKS",
  "MORE_THAN_FOUR_WEEKS",
  "NOT_SURE",
]);
export const symptomSeveritySchema = z.union([z.number().int().min(1).max(10), z.literal("NOT_SURE")]);
export const symptomCharacterSchema = z.enum([
  "SHARP", "DULL", "ACHING", "BURNING", "CRAMPING", "THROBBING", "TIGHT", "NUMBNESS", "TINGLING", "OTHER", "NOT_SURE",
]);
export const symptomFactorSchema = z.enum([
  "MOVEMENT", "REST", "POSITION", "TOUCH", "EATING", "COUGHING", "EXERTION", "MEDICINE", "OTHER", "NONE", "NOT_SURE",
]);

export const symptomInterviewSchema = z.object({
  onset: symptomOnsetSchema,
  duration: symptomDurationSchema,
  severity: symptomSeveritySchema,
  character: z.array(symptomCharacterSchema).min(1),
  betterBy: z.array(symptomFactorSchema).min(1),
  worseBy: z.array(symptomFactorSchema).min(1),
  cancerHistory: answerSchema,
  chiefComplaint: z.string().trim().max(500).optional(),
}).strict().superRefine((symptoms, context) => {
  for (const field of ["character", "betterBy", "worseBy"] as const) {
    const values: readonly string[] = symptoms[field];
    if (values.includes("NOT_SURE") && values.length > 1) {
      context.addIssue({ code: "custom", path: [field], message: "Not sure must be selected by itself." });
    }
    if (values.includes("NONE") && values.length > 1) {
      context.addIssue({ code: "custom", path: [field], message: "None must be selected by itself." });
    }
  }
});

export const regionFollowUpsSchema = z.object({
  headVisionChange: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  headSeizure: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  spineLegWeakness: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  spineNumbness: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  spineBladderBowelChange: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  musculoskeletalCanBearWeight: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
  musculoskeletalVisibleDeformity: z.enum(["YES", "NO", "NOT_SURE", "NOT_ASKED"]),
}).strict();

export const safetyScreenSchema = z.object({
  pacemakerOrIcd: answerSchema,
  cochlearImplant: answerSchema,
  aneurysmClip: answerSchema,
  neurostimulator: answerSchema,
  insulinPump: answerSchema,
  otherImplant: answerSchema,
  metalFragmentsOrShrapnel: answerSchema,
  kidneyDiseaseOrDialysis: answerSchema,
  diabetes: answerSchema,
  contrastAllergy: answerSchema,
  metforminUse: answerSchema,
  thyroidDisease: answerSchema,
  claustrophobia: answerSchema,
  breastfeeding: answerSchema,
}).strict();

export const priorImagingTypeSchema = z.enum(["XRAY", "ULTRASOUND", "CT", "MRI", "OTHER", "NOT_APPLICABLE"]);
export const priorImagingDateSchema = z.enum(["WITHIN_ONE_MONTH", "ONE_TO_SIX_MONTHS", "SIX_TO_TWELVE_MONTHS", "OVER_ONE_YEAR", "NOT_SURE", "NOT_APPLICABLE"]);

export const previousImagingSchema = z.object({
  hasPreviousImaging: answerSchema,
  type: priorImagingTypeSchema,
  approxDate: priorImagingDateSchema,
  reportExists: z.enum(["YES", "NO", "NOT_SURE", "NOT_APPLICABLE"]),
}).strict().superRefine((imaging, context) => {
  if (imaging.hasPreviousImaging === "YES") {
    if (imaging.type === "NOT_APPLICABLE") context.addIssue({ code: "custom", path: ["type"], message: "Choose a previous scan type." });
    if (imaging.approxDate === "NOT_APPLICABLE") context.addIssue({ code: "custom", path: ["approxDate"], message: "Choose an approximate date." });
    if (imaging.reportExists === "NOT_APPLICABLE") context.addIssue({ code: "custom", path: ["reportExists"], message: "Answer whether a report exists." });
  } else if (imaging.type !== "NOT_APPLICABLE" || imaging.approxDate !== "NOT_APPLICABLE" || imaging.reportExists !== "NOT_APPLICABLE") {
    context.addIssue({ code: "custom", path: ["hasPreviousImaging"], message: "Only provide previous scan details when a previous scan is reported." });
  }
});

export const assessmentConsentSchema = z.object({
  accepted: z.literal(true),
  version: z.literal(ASSESSMENT_CONSENT_VERSION),
}).strict();

export const assessmentInputSchema = z.object({
  emergencyCheck: emergencyCheckSchema,
  profile: assessmentProfileSchema,
  bodyRegion: bodyRegionInputSchema,
  symptomInterview: symptomInterviewSchema,
  regionFollowUps: regionFollowUpsSchema,
  safetyScreen: safetyScreenSchema,
  previousImaging: previousImagingSchema,
  consent: assessmentConsentSchema,
}).strict();

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;
export type AssessmentProfile = z.infer<typeof assessmentProfileSchema>;
export type BodyRegion = z.infer<typeof bodyRegionSchema>;
export type BodySubregion = z.infer<typeof bodySubregionSchema>;
export type SymptomInterview = z.infer<typeof symptomInterviewSchema>;
export type RegionFollowUps = z.infer<typeof regionFollowUpsSchema>;
export type SafetyScreen = z.infer<typeof safetyScreenSchema>;
export type PreviousImaging = z.infer<typeof previousImagingSchema>;

export const assessmentEngineInputSchema = z.object({
  emergencyCheck: emergencyCheckSchema,
  profile: z.object({
    ageYears: assessmentAgeSchema,
    sex: assessmentSexSchema,
    pregnancy: pregnancyStatusSchema,
  }).strict(),
  bodyRegion: bodyRegionInputSchema,
  symptomInterview: z.object({
    onset: symptomOnsetSchema,
    duration: symptomDurationSchema,
    severity: symptomSeveritySchema,
    character: z.array(symptomCharacterSchema).min(1),
    betterBy: z.array(symptomFactorSchema).min(1),
    worseBy: z.array(symptomFactorSchema).min(1),
    cancerHistory: answerSchema,
  }).strict(),
  regionFollowUps: regionFollowUpsSchema,
  safetyScreen: safetyScreenSchema,
  previousImaging: previousImagingSchema,
}).strict();

export type AssessmentEngineInput = z.infer<typeof assessmentEngineInputSchema>;

export function toAssessmentEngineInput(input: AssessmentInput): AssessmentEngineInput {
  const symptomInterview = { ...input.symptomInterview };
  delete symptomInterview.chiefComplaint;
  return assessmentEngineInputSchema.parse({
    emergencyCheck: input.emergencyCheck,
    profile: {
      ageYears: input.profile.ageYears,
      sex: input.profile.sex,
      pregnancy: input.profile.pregnancy,
    },
    bodyRegion: input.bodyRegion,
    symptomInterview,
    regionFollowUps: input.regionFollowUps,
    safetyScreen: input.safetyScreen,
    previousImaging: input.previousImaging,
  });
}
