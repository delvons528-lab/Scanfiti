"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Download,
  Info,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  ASSESSMENT_CONSENT_VERSION,
  type AssessmentInput,
  type BodyRegion,
  type BodySubregion,
  type BodyView,
  type RegionFollowUps,
  type SafetyScreen,
} from "@scanfiti/shared";
import type { AssessmentResult, Outcome, SafetyFlagLevel, ScanModality } from "@scanfiti/triage-engine";
import { BodyMap } from "./BodyMap";
import styles from "./assessment.module.css";
import {
  ASSESSMENT_SESSION_KEY,
  bodyRegions,
  bodySubregions,
  canContinueFromStep,
  createAssessmentInput,
  createInitialAssessmentDraft,
  emergencyQuestions,
  followUpQuestions,
  getAssessmentStepGroups,
  normalizeAssessmentDraft,
  safetyQuestions,
  symptomCharacters,
  symptomFactors,
  type AssessmentDraft,
  type AssessmentStepId,
} from "@/lib/assessment/flow";
import { downloadAssessmentPdf } from "@/lib/assessment/pdf";

interface ApiSuccess {
  guestAssessmentId: string;
  result: AssessmentResult;
}

interface ChoiceOption {
  value: string;
  label: string;
}

const yesNoOptions = [
  { value: "YES", label: "Yes" },
  { value: "NO", label: "No" },
  { value: "NOT_SURE", label: "Not sure" },
];

const answerLabels: Record<string, string> = {
  YES: "Yes", NO: "No", NOT_SURE: "Not sure", PAST: "Happened before", NOT_APPLICABLE: "Not applicable",
  FEMALE: "Female", MALE: "Male", INTERSEX: "Intersex", PREFER_NOT_TO_SAY: "Prefer not to say",
  ME: "Me", MY_CHILD: "My child", SOMEONE_ELSE: "Someone else",
  SUDDEN: "Sudden", GRADUAL: "Gradual", AFTER_INJURY: "After an injury",
  LESS_THAN_ONE_DAY: "Less than one day", ONE_TO_THREE_DAYS: "1–3 days", FOUR_TO_SEVEN_DAYS: "4–7 days",
  ONE_TO_FOUR_WEEKS: "1–4 weeks", MORE_THAN_FOUR_WEEKS: "More than 4 weeks",
  WITHIN_ONE_MONTH: "Within the last month", ONE_TO_SIX_MONTHS: "1–6 months ago",
  SIX_TO_TWELVE_MONTHS: "6–12 months ago", OVER_ONE_YEAR: "More than a year ago",
  XRAY: "X-ray", ULTRASOUND: "Ultrasound", CT: "CT", MRI: "MRI", OTHER: "Other",
};

const onsetOptions = [
  { value: "SUDDEN", label: "Sudden" }, { value: "GRADUAL", label: "Gradual" },
  { value: "AFTER_INJURY", label: "After an injury" }, { value: "NOT_SURE", label: "Not sure" },
];
const durationOptions = [
  { value: "LESS_THAN_ONE_DAY", label: "Less than one day" }, { value: "ONE_TO_THREE_DAYS", label: "1–3 days" },
  { value: "FOUR_TO_SEVEN_DAYS", label: "4–7 days" }, { value: "ONE_TO_FOUR_WEEKS", label: "1–4 weeks" },
  { value: "MORE_THAN_FOUR_WEEKS", label: "More than 4 weeks" }, { value: "NOT_SURE", label: "Not sure" },
];
const subjectOptions = [
  { value: "ME", label: "Me" }, { value: "MY_CHILD", label: "My child" },
  { value: "SOMEONE_ELSE", label: "Someone else" },
];
const sexOptions = [
  { value: "FEMALE", label: "Female" }, { value: "MALE", label: "Male" },
  { value: "INTERSEX", label: "Intersex" }, { value: "NOT_SURE", label: "Not sure" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];
const pregnancyOptions = [
  { value: "YES", label: "Yes" }, { value: "NO", label: "No" }, { value: "NOT_SURE", label: "Not sure" },
];
const previousTypeOptions = [
  { value: "XRAY", label: "X-ray" }, { value: "ULTRASOUND", label: "Ultrasound" },
  { value: "CT", label: "CT" }, { value: "MRI", label: "MRI" }, { value: "OTHER", label: "Other" },
];
const previousDateOptions = [
  { value: "WITHIN_ONE_MONTH", label: "Within the last month" }, { value: "ONE_TO_SIX_MONTHS", label: "1–6 months ago" },
  { value: "SIX_TO_TWELVE_MONTHS", label: "6–12 months ago" }, { value: "OVER_ONE_YEAR", label: "More than a year ago" },
  { value: "NOT_SURE", label: "Not sure" },
];

function ChoiceGroup({
  name,
  legend,
  value,
  options,
  onChange,
  errorId,
  error,
  help,
}: {
  name: string;
  legend: string;
  value?: string;
  options: readonly ChoiceOption[];
  onChange(value: string): void;
  errorId?: string;
  error?: boolean;
  help?: string;
}) {
  const describedBy = [help ? `${name}-help` : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset className={styles.questionGroup} aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {help && <p className={styles.questionHelp} id={`${name}-help`}>{help}</p>}
      <div className={styles.choiceList}>
        {options.map((option) => {
          const id = `${name}-${option.value.toLowerCase().replaceAll("_", "-")}`;
          return (
            <label className={styles.choice} htmlFor={id} key={option.value}>
              <input
                id={id}
                name={name}
                type="radio"
                value={option.value}
                checked={value === option.value}
                aria-describedby={error ? errorId : undefined}
                onChange={() => onChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function MultiChoiceGroup({
  name,
  legend,
  values,
  options,
  onChange,
  errorId,
  error,
  help,
}: {
  name: string;
  legend: string;
  values: readonly string[];
  options: readonly ChoiceOption[];
  onChange(values: string[]): void;
  errorId?: string;
  error?: boolean;
  help?: string;
}) {
  const describedBy = [help ? `${name}-help` : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  function toggle(value: string) {
    if (value === "NOT_SURE" || value === "NONE") {
      onChange(values.includes(value) ? [] : [value]);
      return;
    }
    const withoutExclusive = values.filter((item) => item !== "NOT_SURE" && item !== "NONE");
    onChange(withoutExclusive.includes(value) ? withoutExclusive.filter((item) => item !== value) : [...withoutExclusive, value]);
  }
  return (
    <fieldset className={styles.questionGroup} aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {help && <p className={styles.questionHelp} id={`${name}-help`}>{help}</p>}
      <div className={styles.choiceList}>
        {options.map((option) => {
          const id = `${name}-${option.value.toLowerCase().replaceAll("_", "-")}`;
          return (
            <label className={styles.choice} htmlFor={id} key={option.value}>
              <input
                id={id}
                name={`${name}[]`}
                type="checkbox"
                value={option.value}
                checked={values.includes(option.value)}
                aria-describedby={error ? errorId : undefined}
                aria-invalid={error || undefined}
                onChange={() => toggle(option.value)}
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function pageHeading(index: number): { title: string; description: string } {
  const headings = [
    { title: "First, an emergency check", description: "Answer each item. If you select yes, the assessment stops and shows urgent next steps." },
    { title: "Who is this assessment for?", description: "Agree to continue and tell us who you are answering for." },
    { title: "A little about the person", description: "Age and pregnancy information help flag when a clinician needs to review imaging safety." },
    { title: "Where are the symptoms?", description: "Select the body area and the closest part of that area." },
    { title: "When did it start and how severe is it?", description: "Choose the closest answers; not sure is okay." },
    { title: "What do the symptoms feel like?", description: "Choose any descriptions and factors that fit." },
    { title: "A few more details", description: "Answer the questions shown for the area and add any history for the clinician." },
    { title: "MRI safety questions", description: "These answers help flag items that the MRI team must check." },
    { title: "CT and imaging safety", description: "Select any contrast or imaging team details that apply." },
    { title: "Previous imaging and review", description: "Add previous scan details if available, then review your answers." },
  ];
  return headings[index] ?? headings[0];
}

function labelFor(value: string | number | undefined): string {
  if (value === undefined) return "Not answered";
  return answerLabels[String(value)] ?? String(value).replaceAll("_", " ").toLowerCase();
}

function modalityQuestionAnswers(draft: AssessmentDraft, modality: ScanModality): { question: string; answer: string }[] {
  const region = draft.bodyRegion?.region;
  const regionLabel = bodyRegions.find((item) => item.key === region)?.label ?? "Not selected";
  const subregionLabel = region && draft.bodyRegion
    ? bodySubregions[region].find((item) => item.key === draft.bodyRegion?.subregion)?.label
    : undefined;
  const sideLabel = draft.bodyRegion?.side && draft.bodyRegion.side !== "NOT_SURE"
    ? labelFor(draft.bodyRegion.side)
    : undefined;
  const area = [subregionLabel, sideLabel].filter(Boolean).join(" · ") || regionLabel;
  const previousImaging = labelFor(draft.previousImaging.hasPreviousImaging);
  const pregnancy = draft.profile.pregnancy ? labelFor(draft.profile.pregnancy) : "Not applicable based on the profile answers";
  const symptoms = draft.symptomInterview;
  const answer = (key: keyof SafetyScreen) => labelFor(draft.safetyScreen[key]);
  const followUp = (key: keyof RegionFollowUps) => labelFor(draft.regionFollowUps[key]);

  const commonArea = { question: "Where are the symptoms?", answer: area };
  const prior = { question: "Has there been imaging for these symptoms?", answer: previousImaging };
  if (modality === "XRAY") {
    const rows = [commonArea, { question: "How did it start?", answer: labelFor(symptoms.onset) }];
    if (region === "LOWER_LIMB") rows.push({ question: "Can they put weight on the affected leg?", answer: followUp("musculoskeletalCanBearWeight") });
    if (region === "LOWER_LIMB" || region === "UPPER_LIMB") rows.push({ question: "Is there a visible change in shape?", answer: followUp("musculoskeletalVisibleDeformity") });
    rows.push({ question: "Could they be pregnant?", answer: pregnancy }, prior);
    return rows;
  }
  if (modality === "ULTRASOUND") {
    return [
      commonArea,
      { question: "How long has this been happening?", answer: labelFor(symptoms.duration) },
      { question: "What did they select as making it worse?", answer: symptoms.worseBy.map(labelFor).join(", ") || "Not answered" },
      { question: "Could they be pregnant?", answer: pregnancy },
      prior,
    ];
  }
  if (modality === "CT") {
    return [
      commonArea,
      { question: "How did it start?", answer: labelFor(symptoms.onset) },
      { question: "How long has this been happening?", answer: labelFor(symptoms.duration) },
      { question: "How severe does it feel?", answer: labelFor(symptoms.severity) },
      { question: "Could they be pregnant?", answer: pregnancy },
      ...([
        ["kidneyDiseaseOrDialysis", "Kidney disease or dialysis"],
        ["diabetes", "Diabetes"],
        ["contrastAllergy", "Previous contrast reaction"],
        ["metforminUse", "Metformin use"],
        ["thyroidDisease", "Thyroid disease"],
      ] as const).map(([key, question]) => ({ question, answer: answer(key) })),
      prior,
    ];
  }
  const relevantFollowUps = followUpQuestions[region ?? "OTHER"] ?? [];
  const mriQuestions = safetyQuestions.filter(({ group }) => group === "mri-safety");
  return [
    commonArea,
    ...relevantFollowUps.map(({ key, label }) => ({ question: label, answer: followUp(key) })),
    ...mriQuestions.map(({ key, label }) => ({ question: label, answer: answer(key) })),
    prior,
  ];
}

export default function AssessmentWizard() {
  const [draft, setDraft] = useState<AssessmentDraft>(createInitialAssessmentDraft);
  const [stepIndex, setStepIndex] = useState(0);
  const [restored, setRestored] = useState(false);
  const [formError, setFormError] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [consentBusy, setConsentBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [result, setResult] = useState<ApiSuccess | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepGroups = useMemo(() => getAssessmentStepGroups(draft), [draft]);
  const safeIndex = Math.min(stepIndex, stepGroups.length - 1);
  const currentSteps: AssessmentStepId[] = stepGroups[safeIndex] ?? ["emergency"];
  const heading = pageHeading(safeIndex);

  useEffect(() => {
    const restoreProgress = () => {
      try {
        const stored = sessionStorage.getItem(ASSESSMENT_SESSION_KEY);
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (typeof parsed === "object" && parsed !== null) {
            const snapshot = parsed as { draft?: unknown; stepIndex?: unknown };
            setDraft(normalizeAssessmentDraft(snapshot.draft));
            if (typeof snapshot.stepIndex === "number" && Number.isInteger(snapshot.stepIndex) && snapshot.stepIndex >= 0) setStepIndex(snapshot.stepIndex);
          }
        }
      } catch {
        setStorageUnavailable(true);
      } finally {
        setRestored(true);
      }
    };
    const timer = window.setTimeout(restoreProgress, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!restored || emergency || result) return;
    try {
      sessionStorage.setItem(ASSESSMENT_SESSION_KEY, JSON.stringify({ draft, stepIndex: safeIndex }));
    } catch {
      window.setTimeout(() => setStorageUnavailable(true), 0);
    }
  }, [draft, emergency, restored, result, safeIndex]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [safeIndex, emergency, result]);

  function updateDraft(patch: Partial<AssessmentDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setFormError(false);
    setPageError(null);
  }

  function updateProfile(patch: Partial<AssessmentDraft["profile"]>) {
    setDraft((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
    setFormError(false);
    setPageError(null);
  }

  function updateSymptoms(patch: Partial<AssessmentDraft["symptomInterview"]>) {
    setDraft((current) => ({ ...current, symptomInterview: { ...current.symptomInterview, ...patch } }));
    setFormError(false);
    setPageError(null);
  }

  async function showEmergency(emergencyAnswers: AssessmentDraft["emergencyCheck"]) {
    setDraft((current) => ({ ...current, emergencyCheck: emergencyAnswers }));
    setEmergency(true);
    setPageError(null);
    try { sessionStorage.removeItem(ASSESSMENT_SESSION_KEY); } catch { setStorageUnavailable(true); }
    try {
      await fetch("/api/assessments/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emergencyAnswers),
        cache: "no-store",
      });
    } catch {
      // The user-facing emergency instruction remains visible even if the connection is interrupted.
    }
  }

  async function continueFromConsent() {
    if (!draft.consentAccepted) {
      setFormError(true);
      return;
    }
    setConsentBusy(true);
    setPageError(null);
    try {
      const response = await fetch("/api/assessments/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accepted: true, version: ASSESSMENT_CONSENT_VERSION }),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Consent could not be recorded.");
      const data = await response.json() as { token: string };
      if (typeof data.token !== "string") throw new Error("Consent could not be recorded.");
      setDraft((current) => ({ ...current, consentToken: data.token }));
      setStepIndex((index) => Math.min(index + 1, stepGroups.length - 1));
    } catch {
      setPageError("Consent could not be recorded right now. Please try again.");
    } finally {
      setConsentBusy(false);
    }
  }

  async function submitAssessment() {
    try {
      const assessment = createAssessmentInput(draft);
      setSubmitting(true);
      setPageError(null);
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessment, consentToken: draft.consentToken }),
        cache: "no-store",
      });
      const data: unknown = await response.json();
      if (!response.ok || typeof data !== "object" || data === null || !("result" in data) || !("guestAssessmentId" in data)) {
        const message = typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
          ? data.message
          : "We could not create your result. Please try again.";
        throw new Error(message);
      }
      setResult(data as ApiSuccess);
      try { sessionStorage.removeItem(ASSESSMENT_SESSION_KEY); } catch { setStorageUnavailable(true); }
    } catch (error: unknown) {
      setPageError(error instanceof Error ? error.message : "We could not create your result. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentSteps.every((step) => canContinueFromStep(step, draft))) {
      setFormError(true);
      return;
    }
    setFormError(false);
    setPageError(null);
    if (currentSteps.includes("review")) {
      await submitAssessment();
      return;
    }
    if (currentSteps.includes("consent")) {
      await continueFromConsent();
      return;
    }
    setStepIndex((index) => Math.min(index + 1, stepGroups.length - 1));
  }

  function goBack() {
    setFormError(false);
    setPageError(null);
    setStepIndex((index) => Math.max(0, index - 1));
  }

  function restartAssessment() {
    setDraft(createInitialAssessmentDraft());
    setStepIndex(0);
    setFormError(false);
    setPageError(null);
    setEmergency(false);
    setResult(null);
    try { sessionStorage.removeItem(ASSESSMENT_SESSION_KEY); } catch { setStorageUnavailable(true); }
  }

  function makeRadio(name: string, legend: string, value: unknown, options: readonly ChoiceOption[], onChange: (value: string) => void, help?: string): ReactNode {
    return <ChoiceGroup name={name} legend={legend} value={typeof value === "string" || typeof value === "number" ? String(value) : undefined} options={options} onChange={onChange} error={formError} errorId="step-error" help={help} />;
  }

  function makeMulti(name: string, legend: string, values: readonly string[], options: readonly (readonly [string, string])[], onChange: (values: string[]) => void, help?: string): ReactNode {
    return <MultiChoiceGroup name={name} legend={legend} values={values} options={options.map(([value, label]) => ({ value, label }))} onChange={onChange} error={formError} errorId="step-error" help={help} />;
  }

  function renderStep(step: AssessmentStepId): ReactNode {
    const currentStep = step;
    if (currentStep === "emergency") {
      return (
        <div className={styles.emergencyList}>
          <p className={styles.questionHelp}>For each warning sign, tell us whether it is happening now, happened before, does not apply, or you are not sure. If it is not happening now, answer each item and continue with the assessment; tell the clinician about any past or uncertain warning sign. A sign happening now stops the assessment and shows urgent next steps.</p>
          {emergencyQuestions.map(({ key, label }) => (
            <ChoiceGroup
              key={key}
              name={`emergency-${key}`}
              legend={label}
              value={draft.emergencyCheck[key]}
              options={[
                { value: "YES", label: "Happening now" },
                { value: "PAST", label: "Happened before" },
                { value: "NO", label: "No" },
                { value: "NOT_SURE", label: "Not sure" },
              ]}
              error={formError}
              errorId="step-error"
              onChange={(value) => {
                const answers: AssessmentDraft["emergencyCheck"] = { ...draft.emergencyCheck, [key]: value as AssessmentDraft["emergencyCheck"][typeof key] };
                if (value === "YES") void showEmergency(answers);
                else updateDraft({ emergencyCheck: answers });
              }}
            />
          ))}
        </div>
      );
    }
    if (currentStep === "consent") {
      return (
        <fieldset className={styles.questionGroup} aria-describedby={formError ? "step-error" : "assessment-consent-help"}>
          <legend>Assessment consent</legend>
          <p className={styles.questionHelp} id="assessment-consent-help">
            I agree to the processing and secure storage of these health answers for this assessment and a clinician handoff. I understand Scanfiti provides guidance, not a diagnosis. If answering for someone under 16, I will also confirm parent or guardian consent.
          </p>
          <label className={`${styles.choice} ${styles.choiceWide}`} htmlFor="assessment-consent">
            <input
              id="assessment-consent"
              type="checkbox"
              checked={draft.consentAccepted}
              aria-describedby={formError ? "step-error" : "assessment-consent-help"}
              aria-invalid={formError || undefined}
              onChange={(event) => updateDraft({ consentAccepted: event.target.checked, consentToken: null })}
            />
            <span>I agree and want to continue</span>
          </label>
          <p className={styles.fieldHint}>Consent version {ASSESSMENT_CONSENT_VERSION} is recorded with the server time.</p>
        </fieldset>
      );
    }
    if (currentStep === "subject") {
      return makeRadio("subject", "Who are you answering for?", draft.profile.subject, subjectOptions, (value) => updateProfile({ subject: value as AssessmentDraft["profile"]["subject"] }));
    }
    if (currentStep === "age") {
      return (
        <div>
          <label className={styles.inputLabel} htmlFor="assessment-age">
            Age in years
            <input
              className={styles.numberInput}
              id="assessment-age"
              name="ageYears"
              type="number"
              min={0}
              max={120}
              inputMode="numeric"
              value={typeof draft.profile.ageYears === "number" ? draft.profile.ageYears : ""}
              aria-describedby={formError ? "step-error age-help" : "age-help"}
              aria-invalid={formError || undefined}
              onChange={(event) => updateProfile({ ageYears: event.target.value === "" ? undefined : Number(event.target.value) })}
            />
            <span className={styles.fieldHint} id="age-help">Enter a whole number from 0 to 120.</span>
          </label>
          <div className={styles.choiceList}>
            <label className={styles.choice} htmlFor="age-not-sure">
              <input id="age-not-sure" name="age-not-sure" type="checkbox" checked={draft.profile.ageYears === "NOT_SURE"} aria-describedby={formError ? "step-error" : undefined} onChange={(event) => updateProfile({ ageYears: event.target.checked ? "NOT_SURE" : undefined })} />
              <span>Not sure</span>
            </label>
          </div>
        </div>
      );
    }
    if (currentStep === "guardian-consent") {
      return (
        <label className={`${styles.choice} ${styles.choiceWide}`} htmlFor="guardian-consent">
          <input id="guardian-consent" type="checkbox" checked={draft.profile.guardianConsent === true} aria-describedby={formError ? "step-error" : undefined} onChange={(event) => updateProfile({ guardianConsent: event.target.checked })} />
          <span>I am the parent or guardian and confirm I can provide this person’s answers.</span>
        </label>
      );
    }
    if (currentStep === "sex") {
      return makeRadio("assessment-sex", "Choose one answer", draft.profile.sex, sexOptions, (value) => updateProfile({ sex: value as AssessmentDraft["profile"]["sex"], pregnancy: undefined }));
    }
    if (currentStep === "pregnancy") {
      return makeRadio("pregnancy", "Could they be pregnant?", draft.profile.pregnancy, pregnancyOptions, (value) => updateProfile({ pregnancy: value as AssessmentDraft["profile"]["pregnancy"] }));
    }
    if (currentStep === "body-region") {
      const currentView: BodyView = draft.mapView;
      const selectRegion = (region: BodyRegion, side: AssessmentInput["bodyRegion"]["side"], view: "FRONT" | "BACK") => {
        const subregions = bodySubregions[region];
        const general = subregions.find((item) => item.key === "GENERAL")?.key ?? subregions[0]?.key ?? "OTHER";
        updateDraft({ mapView: view, bodyRegion: { region, subregion: general, side, view } });
      };
      return (
        <>
          <BodyMap
            view={currentView}
            selectedRegion={draft.bodyRegion?.region}
            selectedSide={draft.bodyRegion?.side}
            onViewChange={(view) => updateDraft({ mapView: view, ...(draft.bodyRegion ? { bodyRegion: { ...draft.bodyRegion, view } } : {}) })}
            onSelect={selectRegion}
          />
          <fieldset className={styles.questionGroup}>
            <legend>Choose from a list</legend>
            <div className={styles.regionList}>
              {bodyRegions.map((item) => {
                const isSelected = draft.bodyRegion?.region === item.key;
                return (
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    key={item.key}
                    onClick={() => selectRegion(item.key, "NOT_SURE", currentView)}
                  >{item.label}</button>
                );
              })}
            </div>
          </fieldset>
        </>
      );
    }
    if (currentStep === "body-subregion") {
      const region = draft.bodyRegion?.region ?? "OTHER";
      const options = bodySubregions[region].map(({ key, label }) => ({ value: key, label }));
      options.push({ value: "NOT_SURE", label: "Not sure" });
      return makeRadio("body-subregion", "Choose the closest part", draft.bodyRegion?.subregion, options, (value) => {
        if (draft.bodyRegion) updateDraft({ bodyRegion: { ...draft.bodyRegion, subregion: value as BodySubregion } });
      });
    }
    if (currentStep === "onset") {
      return makeRadio("onset", "How did it start?", draft.symptomInterview.onset, onsetOptions, (value) => updateSymptoms({ onset: value as AssessmentDraft["symptomInterview"]["onset"] }));
    }
    if (currentStep === "duration") {
      return makeRadio("duration", "Choose a time period", draft.symptomInterview.duration, durationOptions, (value) => updateSymptoms({ duration: value as AssessmentDraft["symptomInterview"]["duration"] }));
    }
    if (currentStep === "severity") {
      const options = [...Array.from({ length: 10 }, (_, index) => ({ value: String(index + 1), label: String(index + 1) })), { value: "NOT_SURE", label: "Not sure" }];
      return makeRadio("severity", "Select a number", draft.symptomInterview.severity, options, (value) => updateSymptoms({ severity: value === "NOT_SURE" ? "NOT_SURE" : Number(value) }));
    }
    if (currentStep === "character") {
      return makeMulti("character", "Choose any that fit", draft.symptomInterview.character, symptomCharacters, (values) => updateSymptoms({ character: values as AssessmentInput["symptomInterview"]["character"] }), "Not sure must be selected by itself.");
    }
    if (currentStep === "better-by" || currentStep === "worse-by") {
      const key = currentStep === "better-by" ? "betterBy" : "worseBy";
      const values = draft.symptomInterview[key];
      return makeMulti(key, "Choose any that fit", values, symptomFactors, (selected) => updateSymptoms({ [key]: selected as AssessmentInput["symptomInterview"][typeof key] }), "Nothing noticed and Not sure must be selected by themselves.");
    }
    if (currentStep.startsWith("followup:")) {
      const key = currentStep.slice("followup:".length) as keyof RegionFollowUps;
      const question = followUpQuestions[draft.bodyRegion?.region ?? "OTHER"]?.find((item) => item.key === key);
      return makeRadio(`followup-${key}`, "Choose one answer", draft.regionFollowUps[key], yesNoOptions, (value) => updateDraft({ regionFollowUps: { ...draft.regionFollowUps, [key]: value as AssessmentDraft["regionFollowUps"][typeof key] } }), question?.label);
    }
    if (currentStep === "cancer-history") {
      return makeRadio("cancer-history", "Has this person ever been told they have cancer?", draft.symptomInterview.cancerHistory, yesNoOptions, (value) => updateSymptoms({ cancerHistory: value as AssessmentDraft["symptomInterview"]["cancerHistory"] }));
    }
    if (currentStep === "chief-complaint") {
      return (
        <label className={styles.inputLabel} htmlFor="clinician-note">
          Optional note, up to 500 characters
          <textarea className={styles.textArea} id="clinician-note" name="chiefComplaint" maxLength={500} value={draft.symptomInterview.chiefComplaint} aria-describedby="clinician-note-help" onChange={(event) => updateSymptoms({ chiefComplaint: event.target.value.slice(0, 500) })} />
          <span className={styles.fieldHint} id="clinician-note-help">Stored encrypted for clinician review only. It is not used by triage rules and is not sent to an AI service. {draft.symptomInterview.chiefComplaint.length}/500</span>
        </label>
      );
    }
    if (currentStep.startsWith("safety:")) {
      const key = currentStep.slice("safety:".length) as keyof SafetyScreen;
      const question = safetyQuestions.find((item) => item.key === key);
      if (!question) return null;
      const groupQuestions = safetyQuestions.filter((item) => item.group === question.group);
      if (groupQuestions[0]?.key !== key) return null;
      const selectedKeys = groupQuestions.filter((item) => draft.safetyScreen[item.key] === "YES").map((item) => item.key);
      const hasUnknown = groupQuestions.some((item) => draft.safetyScreen[item.key] === "NOT_SURE");
      const allNo = groupQuestions.every((item) => draft.safetyScreen[item.key] === "NO");
      const values = hasUnknown ? ["NOT_SURE"] : allNo ? ["NONE"] : selectedKeys;
      const options = [
        ...groupQuestions.map((item) => ({ value: item.key, label: item.label })),
        { value: "NONE", label: "None of these" },
        { value: "NOT_SURE", label: "Not sure" },
      ];
      return (
        <MultiChoiceGroup
          name={`safety-${question.group}`}
          legend="Select any that apply"
          values={values}
          options={options}
          error={formError}
          errorId="step-error"
          help="Choose None of these if no item applies. Choose Not sure if you are uncertain."
          onChange={(selected) => {
            const next: AssessmentDraft["safetyScreen"] = { ...draft.safetyScreen };
            for (const item of groupQuestions) next[item.key] = selected.includes("NOT_SURE") ? "NOT_SURE" : selected.includes("NONE") ? "NO" : selected.includes(item.key) ? "YES" : "NO";
            updateDraft({ safetyScreen: next });
          }}
        />
      );
    }
    if (currentStep === "previous-imaging") {
      return makeRadio("previous-imaging", "Has there been previous imaging for these symptoms?", draft.previousImaging.hasPreviousImaging, yesNoOptions, (value) => updateDraft({ previousImaging: { ...draft.previousImaging, hasPreviousImaging: value as AssessmentInput["previousImaging"]["hasPreviousImaging"], type: undefined, approxDate: undefined, reportExists: undefined } }));
    }
    if (currentStep === "previous-imaging-type") {
      return makeRadio("previous-imaging-type", "Choose the scan type", draft.previousImaging.type, previousTypeOptions, (value) => updateDraft({ previousImaging: { ...draft.previousImaging, type: value as AssessmentInput["previousImaging"]["type"] } }));
    }
    if (currentStep === "previous-imaging-date") {
      return makeRadio("previous-imaging-date", "Choose an approximate time", draft.previousImaging.approxDate, previousDateOptions, (value) => updateDraft({ previousImaging: { ...draft.previousImaging, approxDate: value as AssessmentInput["previousImaging"]["approxDate"] } }));
    }
    if (currentStep === "previous-imaging-report") {
      return makeRadio("previous-imaging-report", "Choose one answer", draft.previousImaging.reportExists, yesNoOptions, (value) => updateDraft({ previousImaging: { ...draft.previousImaging, reportExists: value as AssessmentInput["previousImaging"]["reportExists"] } }));
    }
    if (currentStep === "review") {
      return <ReviewSummary draft={draft} />;
    }
    return null;
  }

  if (emergency) return <EmergencyScreen onRestart={restartAssessment} />;
  if (result) return <AssessmentResultView result={result} />;

  const progress = Math.round(((safeIndex + 1) / stepGroups.length) * 100);
  return (
    <section className={styles.stepCard} aria-labelledby="assessment-step-title">
      <div className={styles.stepHeader}>
        <p className={styles.stepCount}>Guided assessment</p>
        <h1 id="assessment-step-title" ref={headingRef} tabIndex={-1}>{heading.title}</h1>
        <p>{heading.description}</p>
      </div>
      <div className={styles.progressTrack} role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className={styles.progressValue} style={{ width: `${progress}%` }} />
      </div>
      <p className={styles.progressText} aria-live="polite">Step {safeIndex + 1} of {stepGroups.length}</p>
      {storageUnavailable && <p className={styles.fieldHint} role="status">This browser could not save your progress. Keep this tab open to continue.</p>}
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className={styles.groupedSteps}>
          {currentSteps.map((step) => <div key={step}>{renderStep(step)}</div>)}
        </div>
        {formError && <p className={styles.errorText} id="step-error" role="alert">Choose an answer, or Not sure where it is offered, before continuing.</p>}
        {pageError && <p className={styles.errorText} role="alert">{pageError}</p>}
        <div className={styles.stepNav}>
          <button type="button" onClick={goBack} disabled={safeIndex === 0 || submitting || consentBusy}>
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
          <button type="submit" disabled={submitting || consentBusy}>
            {submitting ? "Saving…" : consentBusy ? "Recording consent…" : currentSteps.includes("review") ? "Get assessment result" : "Continue"}
            {!submitting && !consentBusy && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        </div>
      </form>
      <p className={styles.reviewNotice}>This is triage guidance, not a diagnosis. If your symptoms are urgent or worsening, contact a clinician or emergency service.</p>
    </section>
  );
}

function ReviewSummary({ draft }: { draft: AssessmentDraft }) {
  const region = draft.bodyRegion;
  const regionLabel = bodyRegions.find((item) => item.key === region?.region)?.label ?? "Not selected";
  const subregionLabel = region ? bodySubregions[region.region].find((item) => item.key === region.subregion)?.label : undefined;
  const flags = safetyQuestions.filter(({ key }) => draft.safetyScreen[key] !== "NO").length;
  const pastUrgentSymptoms = emergencyQuestions.filter(({ key }) => draft.emergencyCheck[key] === "PAST" || draft.emergencyCheck[key] === "NOT_SURE");
  return (
    <div className={styles.reviewSummary} aria-label="Assessment answer summary">
      <section><h2>Person</h2><p>{labelFor(draft.profile.subject)} · {labelFor(draft.profile.ageYears)} years · {labelFor(draft.profile.sex)}</p></section>
      <section><h2>Area</h2><p>{regionLabel} · {subregionLabel ?? "Not selected"}</p></section>
      <section><h2>Symptoms</h2><p>{labelFor(draft.symptomInterview.onset)} · {labelFor(draft.symptomInterview.duration)} · severity {labelFor(draft.symptomInterview.severity)}</p></section>
      <section><h2>Safety and previous imaging</h2><p>{flags} safety answers need attention or are not sure · previous imaging: {labelFor(draft.previousImaging.hasPreviousImaging)}</p></section>
      {pastUrgentSymptoms.length > 0 && <section><h2>Previous or uncertain warning signs</h2><p>{pastUrgentSymptoms.map(({ label }) => label).join("; ")} — tell the clinician when this happened and whether it has changed. If one is happening now, stop and get urgent help.</p></section>}
      {draft.symptomInterview.chiefComplaint && <section><h2>Clinician note</h2><p>{draft.symptomInterview.chiefComplaint}</p></section>}
      <section className={styles.modalityQuestionnaire} aria-labelledby="modality-questionnaire-title">
        <h2 id="modality-questionnaire-title">Assessment questions by modality (draft)</h2>
        <p>These pathways reuse your symptom answers and add modality-specific safety checks. The current draft formats a possible examination from the area you selected; a clinician must decide whether imaging is needed and confirm the exact exam.</p>
        <div className={styles.modalityQuestionnaireList}>
          {(["XRAY", "ULTRASOUND", "CT", "MRI"] as const).map((modality) => (
            <details className={styles.modalityQuestionnaireItem} key={modality}>
              <summary>{labelFor(modality)} questions</summary>
              <dl>
                {modalityQuestionAnswers(draft, modality).map(({ question, answer }, index) => (
                  <div key={`${modality}-${index}`}><dt>{question}</dt><dd>{answer}</dd></div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </section>
      <p className={styles.reviewNotice}>The server checks these answers and computes the result. The note for the clinician is excluded from the triage input.</p>
    </div>
  );
}

function EmergencyScreen({ onRestart }: { onRestart(): void }) {
  return (
    <section className={styles.emergencyCard} aria-labelledby="assessment-emergency-title" aria-live="assertive">
      <span className={styles.emergencyIcon}><AlertTriangle size={22} aria-hidden="true" /></span>
      <p className="eyebrow eyebrow-dark">Urgent next step</p>
      <h1 id="assessment-emergency-title" tabIndex={-1}>Please get emergency help now.</h1>
      <div className={styles.emergencyAction}>Call 999 / 112 or go to the nearest emergency department now.</div>
      <p>No scan is suggested here. Please stop this assessment and seek urgent help.</p>
      <p>If possible, ask someone nearby to stay with you and help contact emergency services.</p>
      <p>If you selected “Yes” by mistake, you can restart the assessment.</p>
      <button type="button" className={styles.actionLink} onClick={onRestart}>Restart assessment</button>
    </section>
  );
}

const outcomeLabels: Record<Outcome, string> = {
  SUGGESTION: "SUGGESTION",
  CLINICIAN_REVIEW: "CLINICIAN REVIEW",
  NO_SAFE_SUGGESTION: "NO SAFE SUGGESTION",
  EMERGENCY: "EMERGENCY",
};

function levelIcon(level: SafetyFlagLevel) {
  if (level === "BLOCK") return <Ban size={16} aria-hidden="true" />;
  if (level === "REVIEW") return <ShieldAlert size={16} aria-hidden="true" />;
  return <Info size={16} aria-hidden="true" />;
}

function AssessmentResultView({ result: response }: { result: ApiSuccess }) {
  const { result } = response;
  return (
    <article className={styles.resultCard} aria-labelledby="assessment-result-title">
      <div className={styles.resultBanner} data-status={result.status}>
        {result.status === "SUGGESTION" ? <ShieldCheck size={22} aria-hidden="true" /> : result.status === "NO_SAFE_SUGGESTION" ? <CircleHelp size={22} aria-hidden="true" /> : <CircleAlert size={22} aria-hidden="true" />}
        <div><strong>{outcomeLabels[result.status]}</strong><p>{result.message}</p></div>
      </div>
      <h1 id="assessment-result-title">Options to discuss with a clinician</h1>

      <section className={styles.resultSection} aria-labelledby="scan-options-title">
        <h2 id="scan-options-title">Provisional examinations to discuss</h2>
        {result.options.length ? result.options.map((option) => (
          <div className={styles.scanOption} key={option.modality}>
            <h3>{labelFor(option.modality)}</h3>
            <p className={styles.modalityLabel}>Possible exam: {option.examination}</p>
            <p>{option.reason}</p>
          </div>
        )) : <p>No scan options are shown for these answers. A clinician can help discuss next steps.</p>}
      </section>

      <section className={styles.resultSection} aria-labelledby="why-not-title">
        <h2 id="why-not-title">Why not these?</h2>
        {result.whyNot.length
          ? <ul className={styles.whyNotList}>{result.whyNot.map((item) => <li key={item.modality}><strong>{labelFor(item.modality)}:</strong> {item.reason}</li>)}</ul>
          : <p>No scan types were excluded by these answers.</p>}
      </section>

      <section className={styles.resultSection} aria-labelledby="safety-flags-title">
        <h2 id="safety-flags-title">Safety flags</h2>
        {result.safetyFlags.length
          ? <div className={styles.flagList}>{result.safetyFlags.map((flag) => (
            <div className={styles.safetyFlag} key={flag.id}>
              <span className={styles.flagIcon} data-level={flag.level}>{levelIcon(flag.level)}<span>{flag.level}</span></span>
              <div><strong>{flag.label}</strong><p>{flag.detail}</p></div>
            </div>
          ))}</div>
          : <p><CircleCheck size={15} aria-hidden="true" /> No safety flags were recorded from the answers provided. A clinician still needs to review whether imaging is appropriate.</p>}
      </section>

      <section className={styles.resultSection} aria-labelledby="prep-title">
        <h2 id="prep-title">Preparation checklist</h2>
        {result.prepChecklists.length
          ? result.prepChecklists.map((checklist) => (
            <div className={styles.scanOption} key={checklist.modality}>
              <h3>{labelFor(checklist.modality)}</h3>
              <ul className={styles.checklist}>{checklist.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))
          : <p>Follow any instructions given by the clinician or imaging centre.</p>}
      </section>

      <section className={styles.resultSection} aria-labelledby="next-steps-title">
        <h2 id="next-steps-title">Next steps</h2>
        <p>Contact Scanfiti to ask about consultation availability or participating centres.</p>
        <div className={styles.actionLinks}>
          <Link href="/contact" className={styles.actionLink}>Book a consultation</Link>
          <Link href="/contact" className={styles.actionLink}>Find a partner center</Link>
          <button type="button" className={styles.actionLink} onClick={() => downloadAssessmentPdf(result, response.guestAssessmentId)}><Download size={16} aria-hidden="true" />Download summary PDF</button>
        </div>
      </section>

      <p className={styles.resultId}>Private assessment reference: <code>{response.guestAssessmentId}</code>. <Link href={`/assessments/${encodeURIComponent(response.guestAssessmentId)}`}>Open saved result</Link>. Anyone with this reference can view the saved result, so keep it private.</p>
      <p className={styles.resultDisclaimer}>This is a suggestion to discuss with a clinician, not a scan order. A licensed radiographer or doctor will confirm which scan, if any, is appropriate and safe for you.</p>
    </article>
  );
}
