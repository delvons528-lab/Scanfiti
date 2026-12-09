"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Baby,
  Bone,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  Heart,
  HeartPulse,
  Info,
  Minus,
  Plus,
  ScanLine,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Siren,
  UserRound,
  UsersRound,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ASSESSMENT_CONSENT_VERSION, type AssessmentInput, type BodyRegion, type BodyView, type EmergencyFlag, type RegionFollowUps, type SafetyScreen } from "@scanfiti/shared";
import type { AssessmentResult, Outcome, SafetyFlagLevel } from "@scanfiti/triage-engine";
import { BodyMap } from "./BodyMap";
import styles from "./assessment.module.css";
import {
  ASSESSMENT_SESSION_KEY,
  bodyRegions,
  bodySubregions,
  canContinueFromScreen,
  createAssessmentInput,
  createInitialAssessmentDraft,
  emergencyQuestions,
  followUpQuestions,
  getAssessmentScreens,
  normalizeAssessmentDraft,
  safetyQuestions,
  type AssessmentDraft,
  type AssessmentScreenId,
} from "@/lib/assessment/flow";
import { downloadAssessmentPdf } from "@/lib/assessment/pdf";

interface ApiSuccess {
  guestAssessmentId: string;
  result: AssessmentResult;
}

interface ChoiceOption {
  value: string;
  label: string;
  icon: ReactNode;
}

interface ToggleOption {
  value: string;
  label: string;
  icon: ReactNode;
}

const warningLabels: Record<(typeof emergencyQuestions)[number]["key"], string> = {
  worstHeadacheOrLossOfConsciousness: "Sudden severe headache or fainting",
  chestPainWithBreathlessnessOrSweating: "Chest pain with breathlessness or sweating",
  coughingBlood: "Coughing blood",
  rigidAbdomenOrVomitingBlood: "Rigid belly or vomiting blood",
  newLegWeaknessOrBladderBowelChange: "New leg weakness or loss of bladder or bowel control",
  majorTrauma: "Major injury",
  suddenSevereScrotalPain: "Sudden severe testicle pain",
  possibleSepsisSigns: "Signs of a serious infection",
};

const warningOptions: ToggleOption[] = emergencyQuestions.map(({ key }) => ({
  value: key,
  label: warningLabels[key],
  icon: <AlertTriangle size={19} aria-hidden="true" />,
}));

const subjectOptions: ChoiceOption[] = [
  { value: "ME", label: "Me", icon: <UserRound size={20} aria-hidden="true" /> },
  { value: "MY_CHILD", label: "My child", icon: <Baby size={20} aria-hidden="true" /> },
  { value: "SOMEONE_ELSE", label: "Someone else", icon: <UsersRound size={20} aria-hidden="true" /> },
];

const sexOptions: ChoiceOption[] = [
  { value: "FEMALE", label: "Female", icon: <UserRound size={20} aria-hidden="true" /> },
  { value: "MALE", label: "Male", icon: <UserRound size={20} aria-hidden="true" /> },
  { value: "INTERSEX", label: "Intersex", icon: <UserRound size={20} aria-hidden="true" /> },
  { value: "NOT_SURE", label: "Not sure", icon: <CircleHelp size={20} aria-hidden="true" /> },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say", icon: <Info size={20} aria-hidden="true" /> },
];

const yesNoNotSure: ChoiceOption[] = [
  { value: "YES", label: "Yes", icon: <Check size={20} aria-hidden="true" /> },
  { value: "NO", label: "No", icon: <CircleHelp size={20} aria-hidden="true" /> },
  { value: "NOT_SURE", label: "Not sure", icon: <Info size={20} aria-hidden="true" /> },
];

const onsetOptions: ChoiceOption[] = [
  { value: "SUDDEN", label: "Sudden", icon: <Zap size={20} aria-hidden="true" /> },
  { value: "GRADUAL", label: "Gradual", icon: <Activity size={20} aria-hidden="true" /> },
  { value: "AFTER_INJURY", label: "After an injury", icon: <Bone size={20} aria-hidden="true" /> },
  { value: "NOT_SURE", label: "Not sure", icon: <CircleHelp size={20} aria-hidden="true" /> },
];

const durationOptions: ChoiceOption[] = [
  { value: "UNDER_3_DAYS", label: "Under 3 days", icon: <Clock3 size={20} aria-hidden="true" /> },
  { value: "THREE_DAYS_TO_TWO_WEEKS", label: "3 days to 2 weeks", icon: <Clock3 size={20} aria-hidden="true" /> },
  { value: "TWO_TO_SIX_WEEKS", label: "2 to 6 weeks", icon: <Clock3 size={20} aria-hidden="true" /> },
  { value: "OVER_SIX_WEEKS", label: "Over 6 weeks", icon: <Clock3 size={20} aria-hidden="true" /> },
];

const safetyGroups: { id: string; label: string; icon: ReactNode; keys: readonly (keyof SafetyScreen)[] }[] = [
  { id: "pacemakerOrIcd", label: "Pacemaker or heart device", icon: <HeartPulse size={19} aria-hidden="true" />, keys: ["pacemakerOrIcd"] },
  { id: "otherImplantOrMetal", label: "Other implants or metal", icon: <Shield size={19} aria-hidden="true" />, keys: ["cochlearImplant", "aneurysmClip", "neurostimulator", "insulinPump", "otherImplant", "metalFragmentsOrShrapnel"] },
  { id: "kidneyDiseaseOrDialysis", label: "Kidney disease", icon: <Heart size={19} aria-hidden="true" />, keys: ["kidneyDiseaseOrDialysis"] },
  { id: "diabetes", label: "Diabetes", icon: <Activity size={19} aria-hidden="true" />, keys: ["diabetes"] },
  { id: "contrastAllergy", label: "Contrast allergy", icon: <ShieldAlert size={19} aria-hidden="true" />, keys: ["contrastAllergy"] },
  { id: "thyroidDisease", label: "Thyroid disease", icon: <HeartPulse size={19} aria-hidden="true" />, keys: ["thyroidDisease"] },
  { id: "claustrophobia", label: "Claustrophobia", icon: <CircleHelp size={19} aria-hidden="true" />, keys: ["claustrophobia"] },
  { id: "breastfeeding", label: "Breastfeeding", icon: <Heart size={19} aria-hidden="true" />, keys: ["breastfeeding"] },
];

const allSafetyKeys = safetyQuestions.map(({ key }) => key);

const reducedVariants = {
  enter: { opacity: 1, x: 0 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 1, x: 0 },
};

function ChoiceCards({
  name,
  legend,
  value,
  options,
  onSelect,
}: {
  name: string;
  legend: string;
  value?: string | number;
  options: readonly ChoiceOption[];
  onSelect(value: string): void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <fieldset className={styles.choiceFieldset}>
      <legend>{legend}</legend>
      <div className={styles.answerGrid} data-count={options.length} role="radiogroup" aria-label={legend}>
        {options.map((option) => {
          const selected = String(value) === option.value;
          return (
            <motion.label
              className={styles.answerCard}
              data-selected={selected || undefined}
              key={option.value}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
            >
              <input
                className={styles.visuallyHidden}
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                aria-label={option.label}
                onChange={() => onSelect(option.value)}
              />
              <span className={styles.answerIcon}>{option.icon}</span>
              <span className={styles.answerLabel}>{option.label}</span>
              <AnimatePresence initial={false}>
                {selected && (
                  <motion.span
                    className={styles.answerCheck}
                    initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={reduceMotion ? undefined : { scale: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.16 }}
                    aria-hidden="true"
                  >
                    <Check size={16} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ToggleCards({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: readonly ToggleOption[];
  selected: readonly string[];
  onToggle(value: string): void;
}) {
  const reduceMotion = useReducedMotion();
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    buttons[(index + offset + buttons.length) % buttons.length]?.focus();
  }
  return (
    <div className={styles.answerGrid} role="group" aria-label={label} onKeyDown={moveFocus}>
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <motion.button
            type="button"
            className={styles.answerCard}
            data-selected={isSelected || undefined}
            aria-pressed={isSelected}
            key={option.value}
            onClick={() => onToggle(option.value)}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          >
            <span className={styles.answerIcon}>{option.icon}</span>
            <span className={styles.answerLabel}>{option.label}</span>
            <AnimatePresence initial={false}>
              {isSelected && (
                <motion.span
                  className={styles.answerCheck}
                  initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduceMotion ? undefined : { scale: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16 }}
                  aria-hidden="true"
                >
                  <Check size={16} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}

function screenCopy(screen: AssessmentScreenId, draft: AssessmentDraft): { title: string; note: string } {
  if (screen === "warning") return { title: "Is any of this happening right now?", note: "This helps us show urgent next steps if you need them." };
  if (screen === "consent") return { title: "Do you agree to continue?", note: "Your answers are used to prepare general guidance for a clinician conversation." };
  if (screen === "subject") return { title: "Who is it for?", note: "This helps us use the right words in the questions." };
  if (screen === "age") return { title: "How old are they?", note: "Age can change which safety details a clinician needs to review." };
  if (screen === "guardian-consent") return { title: "Are you their parent or guardian?", note: "A parent or guardian must confirm answers for someone under 16." };
  if (screen === "sex") return { title: "What is their sex?", note: "This helps us ask only the relevant pregnancy question." };
  if (screen === "pregnancy") return { title: "Could they be pregnant?", note: "This can affect which imaging options need clinician review." };
  if (screen === "breastfeeding") return { title: "Are they breastfeeding?", note: "The imaging team may need this information before planning a scan." };
  if (screen === "body-region") return { title: "Where is the problem?", note: "Choose the closest area on the map or from the list." };
  if (screen === "onset") return { title: "How did it start?", note: "The timing can help organize what to discuss." };
  if (screen === "duration") return { title: "How long has it been happening?", note: "Choose the closest time range." };
  if (screen === "severity") return { title: "How strong is it?", note: "Use the number that feels closest right now." };
  if (screen.startsWith("followup:")) {
    const key = screen.slice("followup:".length) as keyof RegionFollowUps;
    const question = (followUpQuestions[draft.bodyRegion?.region ?? "OTHER"] ?? []).find((item) => item.key === key);
    return { title: question?.label ?? "A little more about this area", note: "This helps decide what should be raised with a clinician." };
  }
  if (screen === "safety") return { title: "Do any of these apply?", note: "These details can affect scan safety or preparation." };
  if (screen === "previous-imaging") return { title: "Have they had a scan for this problem before?", note: "Previous images or reports may help the clinician." };
  if (screen === "previous-imaging-type") return { title: "Which scan was it?", note: "If you are not sure, choose the closest answer." };
  return { title: "Anything else you want the clinician to know?", note: "This note is for the clinician and is not used to calculate scan options." };
}

function answerLabel(value: string | number | undefined): string {
  if (value === undefined) return "Not answered";
  const labels: Record<string, string> = {
    YES: "Yes", NO: "No", NOT_SURE: "Not sure", PAST: "Happened before", NOT_APPLICABLE: "Not applicable",
    FEMALE: "Female", MALE: "Male", INTERSEX: "Intersex", PREFER_NOT_TO_SAY: "Prefer not to say",
    ME: "Me", MY_CHILD: "My child", SOMEONE_ELSE: "Someone else", SUDDEN: "Sudden", GRADUAL: "Gradual",
    AFTER_INJURY: "After an injury", ONE_TO_THREE_DAYS: "Under 3 days", FOUR_TO_SEVEN_DAYS: "3 days to 2 weeks",
    ONE_TO_FOUR_WEEKS: "3 days to 2 weeks", MORE_THAN_FOUR_WEEKS: "More than 2 weeks", XRAY: "X-ray",
    ULTRASOUND: "Ultrasound", CT: "CT", MRI: "MRI", OTHER: "Other",
  };
  return labels[String(value)] ?? String(value).replaceAll("_", " ").toLowerCase();
}

function getUrgentState(draft: AssessmentDraft): boolean {
  const warningIsCurrent = emergencyQuestions.some(({ key }) => draft.emergencyCheck[key] === "YES");
  return warningIsCurrent
    || draft.regionFollowUps.spineLegWeakness === "YES"
    || draft.regionFollowUps.spineBladderBowelChange === "YES"
    || draft.regionFollowUps.headSeizure === "YES";
}

export default function AssessmentWizard() {
  const [draft, setDraft] = useState<AssessmentDraft>(createInitialAssessmentDraft);
  const [stepIndex, setStepIndex] = useState(0);
  const [restored, setRestored] = useState(false);
  const [formError, setFormError] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [consentBusy, setConsentBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [result, setResult] = useState<ApiSuccess | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const autoAdvanceRef = useRef<number | null>(null);
  const cancelReviewRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const screens = useMemo(() => getAssessmentScreens(draft), [draft]);
  const safeIndex = Math.min(stepIndex, screens.length - 1);
  const currentScreen = screens[safeIndex] ?? "warning";
  const copy = screenCopy(currentScreen, draft);
  const urgent = getUrgentState(draft);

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
    if (!restored || result) return;
    try {
      sessionStorage.setItem(ASSESSMENT_SESSION_KEY, JSON.stringify({ draft, stepIndex: safeIndex }));
    } catch {
      window.setTimeout(() => setStorageUnavailable(true), 0);
    }
  }, [draft, restored, result, safeIndex]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [currentScreen, reviewing, result]);

  useEffect(() => () => {
    if (autoAdvanceRef.current !== null) window.clearTimeout(autoAdvanceRef.current);
  }, []);

  function clearMessages() {
    setFormError(false);
    setPageError(null);
  }

  function scheduleAdvance() {
    clearMessages();
    setDirection(1);
    if (autoAdvanceRef.current !== null) window.clearTimeout(autoAdvanceRef.current);
    autoAdvanceRef.current = window.setTimeout(() => {
      setStepIndex((index) => Math.min(index + 1, screens.length - 1));
      autoAdvanceRef.current = null;
    }, 350);
  }

  function answerAndAdvance(update: (current: AssessmentDraft) => AssessmentDraft) {
    setDraft(update);
    scheduleAdvance();
  }

  function updateDraft(update: (current: AssessmentDraft) => AssessmentDraft) {
    setDraft(update);
    clearMessages();
  }

  function goBack() {
    if (autoAdvanceRef.current !== null) window.clearTimeout(autoAdvanceRef.current);
    autoAdvanceRef.current = null;
    cancelReviewRef.current = true;
    setReviewing(false);
    setDirection(-1);
    clearMessages();
    setStepIndex((index) => Math.max(index - 1, 0));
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
      const data = await response.json() as { token?: unknown };
      if (typeof data.token !== "string") throw new Error("Consent could not be recorded.");
      setDraft((current) => ({ ...current, consentToken: data.token as string }));
      setDirection(1);
      setStepIndex((index) => Math.min(index + 1, screens.length - 1));
    } catch {
      setPageError("Consent could not be recorded right now. Please try again.");
    } finally {
      setConsentBusy(false);
    }
  }

  async function submitAssessment() {
    cancelReviewRef.current = false;
    setReviewing(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 1_000));
    if (cancelReviewRef.current) return;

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
      setReviewing(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();
    if (!canContinueFromScreen(currentScreen, draft)) {
      setFormError(true);
      return;
    }
    if (currentScreen === "consent") {
      await continueFromConsent();
      return;
    }
    if (currentScreen === "note") {
      await submitAssessment();
      return;
    }
    setDirection(1);
    setStepIndex((index) => Math.min(index + 1, screens.length - 1));
  }

  function updateProfile(patch: Partial<AssessmentDraft["profile"]>) {
    updateDraft((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
  }

  function updateSymptoms(patch: Partial<AssessmentDraft["symptomInterview"]>) {
    updateDraft((current) => ({ ...current, symptomInterview: { ...current.symptomInterview, ...patch } }));
  }

  function warningAnswers(selected: readonly EmergencyFlag[], history: AssessmentDraft["warningHistoryAnswer"]): AssessmentDraft["emergencyCheck"] {
    return Object.fromEntries(emergencyQuestions.map(({ key }) => {
      const answer = selected.includes(key) ? "YES" : history === "YES" ? "PAST" : history === "NOT_SURE" ? "NOT_SURE" : "NO";
      return [key, answer];
    })) as AssessmentDraft["emergencyCheck"];
  }

  function toggleWarning(value: EmergencyFlag) {
    const selected = emergencyQuestions.filter(({ key }) => draft.emergencyCheck[key] === "YES").map(({ key }) => key);
    const next = selected.includes(value) ? selected.filter((key) => key !== value) : [...selected, value];
    updateDraft((current) => ({
      ...current,
      warningSelection: next.length ? "SIGNS" : "NONE",
      warningHistoryAnswer: next.length ? current.warningHistoryAnswer : undefined,
      emergencyCheck: warningAnswers(next, next.length ? current.warningHistoryAnswer : undefined),
    }));
  }

  function chooseWarningStatus(status: "NONE" | "NOT_SURE") {
    const answer = status === "NONE" ? "NO" : "NOT_SURE";
    const emergencyCheck = Object.fromEntries(emergencyQuestions.map(({ key }) => [key, answer])) as AssessmentDraft["emergencyCheck"];
    updateDraft((current) => ({ ...current, warningSelection: status, warningHistoryAnswer: undefined, emergencyCheck }));
  }

  function setWarningHistory(value: string) {
    const history = value as AssessmentDraft["warningHistoryAnswer"];
    const selected = emergencyQuestions.filter(({ key }) => draft.emergencyCheck[key] === "YES").map(({ key }) => key);
    updateDraft((current) => ({
      ...current,
      warningHistoryAnswer: history,
      emergencyCheck: warningAnswers(selected, history),
    }));
  }

  function toggleSafety(value: string) {
    const selected = safetyGroups.filter((group) => group.keys.some((key) => draft.safetyScreen[key] === "YES")).map((group) => group.id);
    const next = selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
    const safetyScreen = Object.fromEntries(allSafetyKeys.map((key) => [
      key,
      safetyGroups.some((group) => next.includes(group.id) && group.keys.includes(key)) ? "YES" : "NO",
    ])) as SafetyScreen;
    updateDraft((current) => ({ ...current, safetyScreen }));
  }

  function chooseSafetyStatus(status: "NONE" | "NOT_SURE") {
    const answer = status === "NONE" ? "NO" : "NOT_SURE";
    const safetyScreen = Object.fromEntries(allSafetyKeys.map((key) => [key, answer])) as SafetyScreen;
    updateDraft((current) => ({ ...current, safetyScreen }));
  }

  function selectRegion(region: BodyRegion, side: AssessmentInput["bodyRegion"]["side"], view: "FRONT" | "BACK") {
    updateDraft((current) => {
      const previous = current.bodyRegion;
      const subregion = previous?.region === region
        ? previous.subregion
        : bodySubregions[region].find((item) => item.key === "GENERAL")?.key ?? bodySubregions[region][0].key;
      return { ...current, mapView: view, bodyRegion: { region, subregion, side, view } };
    });
  }

  function renderScreen(screen: AssessmentScreenId): ReactNode {
    if (screen === "warning") {
      const selected = emergencyQuestions.filter(({ key }) => draft.emergencyCheck[key] === "YES").map(({ key }) => key);
      const chips: ToggleOption[] = [
        ...warningOptions,
        { value: "NONE", label: "None of these", icon: <ShieldCheck size={19} aria-hidden="true" /> },
        { value: "NOT_SURE", label: "I’m not sure", icon: <CircleHelp size={19} aria-hidden="true" /> },
      ];
      const isNone = draft.warningSelection === "NONE";
      const isNotSure = draft.warningSelection === "NOT_SURE";
      return (
        <>
          <p className={styles.fieldLabel}>Choose all that apply.</p>
          <ToggleCards
            label="Warning signs happening right now"
            options={chips}
            selected={[...selected, ...(isNone ? ["NONE"] : []), ...(isNotSure ? ["NOT_SURE"] : [])]}
            onToggle={(value) => {
              if (value === "NONE" || value === "NOT_SURE") chooseWarningStatus(value);
              else toggleWarning(value as EmergencyFlag);
            }}
          />
          {(selected.length > 0 || isNone) && (
            <div className={styles.historyQuestion}>
              <ChoiceCards
                name="warning-history"
                legend="Has any happened before, but not right now?"
                value={draft.warningHistoryAnswer}
                options={yesNoNotSure}
                onSelect={setWarningHistory}
              />
            </div>
          )}
        </>
      );
    }
    if (screen === "consent") {
      return (
        <div className={styles.consentBox}>
          <p>Scanfiti provides general guidance to help organize a conversation with a clinician. It does not provide a diagnosis or a scan order.</p>
          <label className={styles.consentChoice}>
            <input
              type="checkbox"
              checked={draft.consentAccepted}
              aria-invalid={formError || undefined}
              onChange={(event) => updateDraft((current) => ({ ...current, consentAccepted: event.target.checked, consentToken: null }))}
            />
            <span>I agree to continue and have my answers processed for this assessment.</span>
          </label>
          <p className={styles.fieldHint}>Consent version {ASSESSMENT_CONSENT_VERSION} is recorded with the server time.</p>
        </div>
      );
    }
    if (screen === "subject") {
      return <ChoiceCards name="subject" legend="Choose one" value={draft.profile.subject} options={subjectOptions} onSelect={(value) => answerAndAdvance((current) => ({ ...current, profile: { ...current.profile, subject: value as AssessmentDraft["profile"]["subject"] } }))} />;
    }
    if (screen === "age") {
      const age = typeof draft.profile.ageYears === "number" ? draft.profile.ageYears : 0;
      return (
        <div className={styles.ageControl}>
          <label className={styles.fieldLabel} htmlFor="assessment-age">Age in years</label>
          <div className={styles.stepper}>
            <button type="button" aria-label="Decrease age" onClick={() => updateProfile({ ageYears: Math.max(0, age - 1) })}><Minus size={18} aria-hidden="true" /></button>
            <input
              id="assessment-age"
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              value={typeof draft.profile.ageYears === "number" ? draft.profile.ageYears : ""}
              onChange={(event) => updateProfile({ ageYears: event.target.value === "" ? undefined : Number(event.target.value) })}
            />
            <button type="button" aria-label="Increase age" onClick={() => updateProfile({ ageYears: Math.min(120, age + 1) })}><Plus size={18} aria-hidden="true" /></button>
          </div>
          <button
            className={styles.notSureButton}
            type="button"
            aria-pressed={draft.profile.ageYears === "NOT_SURE"}
            onClick={() => answerAndAdvance((current) => ({ ...current, profile: { ...current.profile, ageYears: "NOT_SURE" } }))}
          >Not sure</button>
          <p className={styles.fieldHint}>Enter a whole number from 0 to 120.</p>
        </div>
      );
    }
    if (screen === "guardian-consent") {
      return (
        <label className={styles.consentChoice}>
          <input type="checkbox" checked={draft.profile.guardianConsent === true} onChange={(event) => updateProfile({ guardianConsent: event.target.checked })} />
          <span>I am the parent or guardian and confirm I can provide this person’s answers.</span>
        </label>
      );
    }
    if (screen === "sex") {
      return <ChoiceCards name="assessment-sex" legend="Choose one" value={draft.profile.sex} options={sexOptions} onSelect={(value) => answerAndAdvance((current) => ({ ...current, profile: { ...current.profile, sex: value as AssessmentDraft["profile"]["sex"], pregnancy: undefined } }))} />;
    }
    if (screen === "pregnancy") {
      return <ChoiceCards name="pregnancy" legend="Choose one" value={draft.profile.pregnancy} options={yesNoNotSure} onSelect={(value) => answerAndAdvance((current) => ({ ...current, profile: { ...current.profile, pregnancy: value as AssessmentDraft["profile"]["pregnancy"] } }))} />;
    }
    if (screen === "breastfeeding") {
      return <ChoiceCards name="breastfeeding" legend="Choose one" value={draft.safetyScreen.breastfeeding} options={yesNoNotSure} onSelect={(value) => answerAndAdvance((current) => ({ ...current, safetyScreen: { ...current.safetyScreen, breastfeeding: value as AssessmentDraft["safetyScreen"]["breastfeeding"] } }))} />;
    }
    if (screen === "body-region") {
      const region = draft.bodyRegion?.region;
      const limbRegion = region === "UPPER_LIMB" || region === "LOWER_LIMB";
      const mapView: BodyView = draft.mapView;
      return (
        <>
          <BodyMap
            view={mapView}
            selectedRegion={region}
            selectedSide={draft.bodyRegion?.side}
            onViewChange={(view) => updateDraft((current) => ({
              ...current,
              mapView: view,
              ...(current.bodyRegion ? { bodyRegion: { ...current.bodyRegion, view } } : {}),
            }))}
            onSelect={selectRegion}
          />
          <fieldset className={styles.choiceFieldset}>
            <legend>Or choose from the list</legend>
            <div className={styles.regionGrid} role="group" aria-label="Body areas">
              {bodyRegions.map((item) => (
                <button
                  type="button"
                  className={styles.regionChoice}
                  aria-pressed={region === item.key}
                  key={item.key}
                  onClick={() => selectRegion(item.key, item.key === "UPPER_LIMB" || item.key === "LOWER_LIMB" ? "NOT_SURE" : "MIDLINE", mapView)}
                >{item.label}</button>
              ))}
            </div>
          </fieldset>
          {region && (
            <label className={styles.fieldLabel} htmlFor="assessment-subregion">
              Choose a closer area
              <select
                id="assessment-subregion"
                className={styles.selectInput}
                value={draft.bodyRegion?.subregion ?? ""}
                onChange={(event) => updateDraft((current) => current.bodyRegion ? { ...current, bodyRegion: { ...current.bodyRegion, subregion: event.target.value as AssessmentInput["bodyRegion"]["subregion"] } } : current)}
              >
                <option value="" disabled>Choose an area</option>
                {bodySubregions[region].map((item) => <option value={item.key} key={item.key}>{item.label}</option>)}
              </select>
            </label>
          )}
          {limbRegion && (
            <ChoiceCards
              name="body-side"
              legend="Which side?"
              value={draft.bodyRegion?.side}
              options={[
                { value: "LEFT", label: "Left", icon: <ArrowLeft size={19} aria-hidden="true" /> },
                { value: "RIGHT", label: "Right", icon: <ArrowRight size={19} aria-hidden="true" /> },
                { value: "BOTH", label: "Both", icon: <UsersRound size={19} aria-hidden="true" /> },
                { value: "NOT_SURE", label: "Not sure", icon: <CircleHelp size={19} aria-hidden="true" /> },
              ]}
              onSelect={(side) => updateDraft((current) => current.bodyRegion ? { ...current, bodyRegion: { ...current.bodyRegion, side: side as AssessmentInput["bodyRegion"]["side"] } } : current)}
            />
          )}
        </>
      );
    }
    if (screen === "onset") {
      return <ChoiceCards name="symptom-onset" legend="Choose one" value={draft.symptomInterview.onset} options={onsetOptions} onSelect={(value) => answerAndAdvance((current) => ({ ...current, symptomInterview: { ...current.symptomInterview, onset: value as AssessmentInput["symptomInterview"]["onset"] } }))} />;
    }
    if (screen === "duration") {
      const enumValue: Record<string, AssessmentInput["symptomInterview"]["duration"]> = {
        UNDER_3_DAYS: "ONE_TO_THREE_DAYS",
        THREE_DAYS_TO_TWO_WEEKS: "ONE_TO_FOUR_WEEKS",
        TWO_TO_SIX_WEEKS: "MORE_THAN_FOUR_WEEKS",
        OVER_SIX_WEEKS: "MORE_THAN_FOUR_WEEKS",
      };
      return <ChoiceCards name="symptom-duration" legend="Choose one" value={draft.symptomInterview.durationRange} options={durationOptions} onSelect={(value) => answerAndAdvance((current) => ({ ...current, symptomInterview: { ...current.symptomInterview, durationRange: value as AssessmentDraft["symptomInterview"]["durationRange"], duration: enumValue[value] } }))} />;
    }
    if (screen === "severity") {
      const options = Array.from({ length: 10 }, (_, index) => ({ value: String(index + 1), label: String(index + 1), icon: <Activity size={17} aria-hidden="true" /> }));
      return (
        <>
          <ChoiceCards
            name="severity"
            legend="Choose a number from 1 to 10"
            value={draft.symptomInterview.severity}
            options={options}
            onSelect={(value) => answerAndAdvance((current) => ({ ...current, symptomInterview: { ...current.symptomInterview, severity: Number(value) } }))}
          />
          <div className={styles.severityScale} aria-hidden="true"><span>Mild</span><span>Moderate</span><span>Severe</span></div>
        </>
      );
    }
    if (screen.startsWith("followup:")) {
      const key = screen.slice("followup:".length) as keyof RegionFollowUps;
      return (
        <ChoiceCards
          name={"followup-" + key}
          legend="Choose one"
          value={draft.regionFollowUps[key]}
          options={yesNoNotSure}
          onSelect={(value) => answerAndAdvance((current) => ({ ...current, regionFollowUps: { ...current.regionFollowUps, [key]: value as AssessmentDraft["regionFollowUps"][typeof key] } }))}
        />
      );
    }
    if (screen === "safety") {
      const selected = safetyGroups.filter((group) => group.keys.some((key) => draft.safetyScreen[key] === "YES")).map((group) => group.id);
      const uncertain = allSafetyKeys.length > 0 && allSafetyKeys.every((key) => draft.safetyScreen[key] === "NOT_SURE");
      const answeredNone = allSafetyKeys.length > 0 && allSafetyKeys.every((key) => draft.safetyScreen[key] === "NO");
      const options: ToggleOption[] = [
        ...safetyGroups.map((group) => ({ value: group.id, label: group.label, icon: group.icon })),
        { value: "NONE", label: "None of these", icon: <ShieldCheck size={19} aria-hidden="true" /> },
        { value: "NOT_SURE", label: "I’m not sure", icon: <CircleHelp size={19} aria-hidden="true" /> },
      ];
      return (
        <ToggleCards
          label="Health and scan-safety details"
          options={options}
          selected={[...selected, ...(answeredNone ? ["NONE"] : []), ...(uncertain ? ["NOT_SURE"] : [])]}
          onToggle={(value) => {
            if (value === "NONE" || value === "NOT_SURE") chooseSafetyStatus(value);
            else toggleSafety(value);
          }}
        />
      );
    }
    if (screen === "previous-imaging") {
      return <ChoiceCards name="previous-imaging" legend="Choose one" value={draft.previousImaging.hasPreviousImaging} options={yesNoNotSure} onSelect={(value) => answerAndAdvance((current) => ({ ...current, previousImaging: { ...current.previousImaging, hasPreviousImaging: value as AssessmentInput["previousImaging"]["hasPreviousImaging"], type: undefined, approxDate: undefined, reportExists: undefined } }))} />;
    }
    if (screen === "previous-imaging-type") {
      const options: ChoiceOption[] = [
        { value: "XRAY", label: "X-ray", icon: <ScanLine size={19} aria-hidden="true" /> },
        { value: "ULTRASOUND", label: "Ultrasound", icon: <Activity size={19} aria-hidden="true" /> },
        { value: "CT", label: "CT", icon: <ScanLine size={19} aria-hidden="true" /> },
        { value: "MRI", label: "MRI", icon: <ScanLine size={19} aria-hidden="true" /> },
        { value: "OTHER", label: "Not sure / another type", icon: <CircleHelp size={19} aria-hidden="true" /> },
      ];
      return <ChoiceCards name="previous-imaging-type" legend="Choose one" value={draft.previousImaging.type} options={options} onSelect={(value) => answerAndAdvance((current) => ({ ...current, previousImaging: { ...current.previousImaging, type: value as AssessmentInput["previousImaging"]["type"] } }))} />;
    }
    return (
      <label className={styles.fieldLabel} htmlFor="clinician-note">
        Optional note
        <textarea
          id="clinician-note"
          className={styles.textArea}
          maxLength={500}
          rows={5}
          value={draft.symptomInterview.chiefComplaint}
          onChange={(event) => updateSymptoms({ chiefComplaint: event.target.value.slice(0, 500) })}
        />
        <span className={styles.fieldHint}>{draft.symptomInterview.chiefComplaint.length} of 500 characters</span>
      </label>
    );
  }

  if (!restored) return <p className={styles.loading} role="status">Preparing your questions…</p>;
  if (result) return <AssessmentResultView response={result} reduceMotion={Boolean(reduceMotion)} />;

  const progress = Math.round(((safeIndex + 1) / screens.length) * 100);
  const variants = reduceMotion ? reducedVariants : {
    enter: (flowDirection: number) => ({ opacity: 0, x: flowDirection > 0 ? 36 : -36 }),
    center: { opacity: 1, x: 0 },
    exit: (flowDirection: number) => ({ opacity: 0, x: flowDirection > 0 ? -36 : 36 }),
  };

  return (
    <div className={styles.wizard}>
      {urgent && (
        <div className={styles.urgentBanner} role="status" aria-live="polite" aria-atomic="true">
          <Siren size={21} aria-hidden="true" />
          <p>Some of your answers need urgent attention. Call 999 / 112 or go to the nearest emergency department now. You can keep answering, but do not wait for the result.</p>
          <a href="tel:999">Call 999</a>
        </div>
      )}
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        {reviewing ? (
          <motion.section
            key="reviewing"
            className={styles.questionCard}
            initial={reduceMotion ? false : "enter"}
            animate="center"
            exit="exit"
            custom={direction}
            variants={variants}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
            aria-labelledby="assessment-review-title"
          >
            <div className={styles.reviewingPanel} role="status" aria-live="polite">
              <div className={styles.scanGraphic} aria-hidden="true"><ScanLine size={27} /><span /></div>
              <h1 id="assessment-review-title" ref={headingRef} tabIndex={-1}>Reviewing your answers</h1>
              <p>Putting your answers together for a clinician conversation.</p>
            </div>
            <div className={styles.stepNavigation}>
              <button type="button" className={styles.backButton} onClick={goBack}><ArrowLeft size={17} aria-hidden="true" /> Back</button>
              <span className={styles.savingText}>{submitting ? "Preparing your guidance…" : "One moment…"}</span>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key={currentScreen}
            className={styles.questionCard}
            initial={reduceMotion ? false : "enter"}
            animate="center"
            exit="exit"
            custom={direction}
            variants={variants}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
            aria-labelledby="assessment-step-title"
          >
            <div className={styles.progressHead}>
              <span>Guided assessment</span>
              <span>Step {safeIndex + 1} of {screens.length}</span>
            </div>
            <div className={styles.progressTrack} role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <motion.div className={styles.progressValue} initial={false} animate={{ width: progress + "%" }} transition={{ duration: reduceMotion ? 0 : 0.28 }} />
            </div>
            <div className={styles.questionHeading} aria-live="polite" aria-atomic="true">
              <h1 id="assessment-step-title" ref={headingRef} tabIndex={-1}>{copy.title}</h1>
              <p>{copy.note}</p>
            </div>
            {storageUnavailable && <p className={styles.fieldHint} role="status">This browser could not save your progress. Keep this tab open to continue.</p>}
            <form onSubmit={(event) => void onSubmit(event)} noValidate>
              <div className={styles.questionContent}>{renderScreen(currentScreen)}</div>
              {formError && <p className={styles.errorText} role="alert">Choose an answer before continuing.</p>}
              {pageError && <p className={styles.errorText} role="alert">{pageError}</p>}
              <div className={styles.stepNavigation}>
                <button type="button" className={styles.backButton} onClick={goBack} disabled={safeIndex === 0 || submitting || consentBusy}>
                  <ArrowLeft size={17} aria-hidden="true" /> Back
                </button>
                <button type="submit" className={styles.continueButton} disabled={submitting || consentBusy}>
                  {consentBusy ? "Recording consent…" : currentScreen === "note" ? "Get guidance" : "Continue"}
                  {!consentBusy && <ArrowRight size={17} aria-hidden="true" />}
                </button>
              </div>
            </form>
            <p className={styles.guidanceNote}>This is triage guidance, not a diagnosis. If symptoms are urgent or worsening, contact a clinician or emergency service.</p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

const outcomeLabels: Record<Outcome, string> = {
  SUGGESTION: "SUGGESTION",
  CLINICIAN_REVIEW: "CLINICIAN REVIEW",
  NO_SAFE_SUGGESTION: "NO SAFE SUGGESTION",
  EMERGENCY: "EMERGENCY",
};

function levelIcon(level: SafetyFlagLevel) {
  if (level === "BLOCK") return <ShieldAlert size={18} aria-hidden="true" />;
  if (level === "REVIEW") return <Info size={18} aria-hidden="true" />;
  return <CircleHelp size={18} aria-hidden="true" />;
}

function AssessmentResultView({ response, reduceMotion }: { response: ApiSuccess; reduceMotion: boolean }) {
  const { result } = response;
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const rankedOptions = [...result.options].sort((left, right) => left.rank - right.rank);
  const primaryOption = rankedOptions[0];
  const primaryChecklist = primaryOption
    ? result.prepChecklists.find((checklist) => checklist.modality === primaryOption.modality)
    : undefined;
  const resultVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  };
  const itemVariants = reduceMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : { hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } };
  const emergency = result.status === "EMERGENCY";

  if (emergency) {
    return (
      <motion.article
        className={styles.emergencyResult}
        variants={resultVariants}
        initial="hidden"
        animate="visible"
        aria-labelledby="assessment-result-title"
      >
        <motion.div variants={itemVariants} className={styles.emergencyResultIcon}><Siren size={25} aria-hidden="true" /></motion.div>
        <motion.p variants={itemVariants} className={styles.resultEyebrow}>Urgent next step</motion.p>
        <motion.h1 variants={itemVariants} id="assessment-result-title" tabIndex={-1}>Please get emergency help now.</motion.h1>
        <motion.p variants={itemVariants} className={styles.emergencyMessage}>{result.message}</motion.p>
        <motion.p variants={itemVariants}>No scan options are shown for these answers. Please contact emergency services or go to the nearest emergency department now.</motion.p>
        <motion.a variants={itemVariants} className={styles.emergencyCall} href="tel:999">Call 999</motion.a>
        <motion.section variants={itemVariants} className={styles.emergencyInfo} aria-labelledby="emergency-info-title">
          <p className={styles.infoOnly}>For information only</p>
          <h2 id="emergency-info-title">Imaging the emergency team may use for these symptoms</h2>
          <p>Do not delay care to arrange a scan. The emergency team decides what is needed.</p>
          {result.indicativeExaminations?.length ? (
            <ul className={styles.indicativeList}>
              {result.indicativeExaminations.map((item) => (
                <li key={`${item.modality}-${item.examination}`}>
                  <strong>{item.examination}</strong>
                  <span>{item.reason}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </motion.section>
        <motion.p variants={itemVariants} className={styles.resultDisclaimer}>This is a suggestion to discuss with a clinician, not a scan order. A licensed radiographer or doctor will confirm which scan, if any, is appropriate and safe for you.</motion.p>
      </motion.article>
    );
  }

  return (
    <motion.article
      className={styles.resultCard}
      variants={resultVariants}
      initial="hidden"
      animate="visible"
      aria-labelledby="assessment-result-title"
    >
      {primaryOption ? (
        <motion.section variants={itemVariants} className={styles.primaryExamCard} aria-labelledby="assessment-result-title">
          <p className={styles.resultEyebrow}>Suggested examination to discuss with a clinician</p>
          <h1 id="assessment-result-title" tabIndex={-1}>{primaryOption.examination}</h1>
          <p>{primaryOption.reason}</p>
          <div className={styles.examBadges}>
            <span className={styles.radiationBadge} data-radiation={primaryOption.usesIonizingRadiation ? "yes" : "no"}>
              {primaryOption.usesIonizingRadiation ? "Uses ionizing radiation" : "Does not use ionizing radiation"}
            </span>
            <span className={styles.outcomeBadge} data-status={result.status}>{outcomeLabels[result.status]}</span>
          </div>
        </motion.section>
      ) : (
        <motion.section variants={itemVariants} className={styles.primaryExamCard} aria-labelledby="assessment-result-title">
          <p className={styles.resultEyebrow}>{outcomeLabels[result.status]}</p>
          <h1 id="assessment-result-title" tabIndex={-1}>{result.status === "NO_SAFE_SUGGESTION" ? "No scan can be named safely" : "Imaging may not be needed first"}</h1>
          <p>{result.displayMessage}</p>
        </motion.section>
      )}

      <motion.div variants={itemVariants} className={styles.resultBanner} data-status={result.status}>
        {result.status === "SUGGESTION" ? <ShieldCheck size={23} aria-hidden="true" /> : result.status === "NO_SAFE_SUGGESTION" ? <CircleHelp size={23} aria-hidden="true" /> : <Info size={23} aria-hidden="true" />}
        <div><strong>{outcomeLabels[result.status]}</strong><p>{result.displayMessage}</p></div>
      </motion.div>

      <motion.section variants={itemVariants} className={styles.resultSection} aria-labelledby="other-options-title">
        <h2 id="other-options-title">Other options</h2>
        {rankedOptions.slice(1).length ? rankedOptions.slice(1).map((option) => (
          <article className={styles.scanOption} key={option.modality}>
            <span className={styles.optionRank}>Option {option.rank}</span>
            <h3>{option.examination}</h3>
            <p className={styles.modalityLabel}>{answerLabel(option.modality)}{option.usesIonizingRadiation ? " · Uses ionizing radiation" : " · Does not use ionizing radiation"}</p>
            <p>{option.reason}</p>
          </article>
        )) : <p>{primaryOption ? "No other provisional examinations are listed." : "No examination options are listed for these answers."}</p>}
      </motion.section>

      <motion.details variants={itemVariants} className={styles.resultAccordion}>
        <summary><span>Why not these?</span><ChevronDown size={18} aria-hidden="true" /></summary>
        {result.whyNot.length
          ? <ul className={styles.whyNotList}>{result.whyNot.map((item) => <li key={item.modality}><strong>{answerLabel(item.modality)}:</strong> {item.reason}</li>)}</ul>
          : <p>No scan types were excluded by these answers.</p>}
      </motion.details>

      <motion.section variants={itemVariants} className={styles.resultSection} aria-labelledby="safety-flags-title">
        <h2 id="safety-flags-title">Safety flags</h2>
        {result.safetyFlags.length
          ? <div className={styles.flagList}>{result.safetyFlags.map((flag) => (
            <div className={styles.safetyFlag} key={flag.id}>
              <span className={styles.flagIcon} data-level={flag.level}>{levelIcon(flag.level)}<span>{flag.level}</span></span>
              <div><strong>{flag.label}</strong><p>{flag.detail}</p></div>
            </div>
          ))}</div>
          : <p className={styles.noFlags}><ShieldCheck size={18} aria-hidden="true" /> No safety flags were recorded from the answers provided. A clinician still needs to review whether imaging is appropriate.</p>}
      </motion.section>

      <motion.section variants={itemVariants} className={styles.resultSection} aria-labelledby="prep-title">
        <h2 id="prep-title">Preparation checklist</h2>
        {primaryChecklist
          ? <div className={styles.scanOption}>
              <h3>{primaryOption?.examination}</h3>
              <ul className={styles.checklist}>{primaryChecklist.items.map((item, index) => {
                const id = primaryChecklist.modality + "-prep-" + index;
                return (
                  <li key={id}>
                    <label><input type="checkbox" checked={checkedItems[id] ?? false} onChange={(event) => setCheckedItems((current) => ({ ...current, [id]: event.target.checked }))} /><span>{item}</span></label>
                  </li>
                );
              })}</ul>
            </div>
          : <p>Follow any instructions given by the clinician or imaging centre.</p>}
      </motion.section>

      <motion.section variants={itemVariants} className={styles.resultSection} aria-labelledby="next-steps-title">
        <h2 id="next-steps-title">What happens next</h2>
        <p>A clinician confirms the right scan.</p>
        <div className={styles.actionLinks}>
          <Link href="/contact" className={styles.actionLink}>Book a consultation</Link>
          <span className={styles.actionSoon}>Find a partner center <small>Available soon</small></span>
          <button type="button" className={styles.actionLink} onClick={() => downloadAssessmentPdf(result, response.guestAssessmentId)}><Download size={17} aria-hidden="true" />Download summary</button>
        </div>
      </motion.section>

      <motion.p variants={itemVariants} className={styles.resultId}>Private assessment reference: <code>{response.guestAssessmentId}</code>. <Link href={`/assessments/${encodeURIComponent(response.guestAssessmentId)}`}>Open saved result</Link>. Anyone with this reference can view the saved result, so keep it private.</motion.p>
      <motion.p variants={itemVariants} className={styles.resultDisclaimer}>This is a suggestion to discuss with a clinician, not a scan order. A licensed radiographer or doctor will confirm which scan, if any, is appropriate and safe for you.</motion.p>
    </motion.article>
  );
}
