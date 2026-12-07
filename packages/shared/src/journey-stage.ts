import { AppError } from "./app-error";

export const journeyStages = [
  "IDENTIFIED",
  "COMPLAINT_CAPTURED",
  "SAFETY_SCREENED",
  "TRIAGED",
  "CONSULT_BOOKED",
  "CONSULT_COMPLETED",
  "IMAGING_REQUEST_ISSUED",
  "PREP_SENT",
  "SCAN_ATTENDED",
  "REPORT_RECEIVED",
  "FOLLOW_UP_DONE",
  "EMERGENCY_REDIRECTED",
  "NO_SAFE_SUGGESTION",
  "CANCELLED",
] as const;

export type JourneyStage = (typeof journeyStages)[number];

export const allowedJourneyTransitions: Readonly<
  Record<JourneyStage, readonly JourneyStage[]>
> = {
  IDENTIFIED: ["COMPLAINT_CAPTURED", "CANCELLED"],
  COMPLAINT_CAPTURED: ["SAFETY_SCREENED", "EMERGENCY_REDIRECTED", "CANCELLED"],
  SAFETY_SCREENED: [
    "TRIAGED",
    "EMERGENCY_REDIRECTED",
    "NO_SAFE_SUGGESTION",
    "CANCELLED",
  ],
  TRIAGED: ["CONSULT_BOOKED", "NO_SAFE_SUGGESTION", "CANCELLED"],
  CONSULT_BOOKED: ["CONSULT_COMPLETED", "CANCELLED"],
  CONSULT_COMPLETED: ["IMAGING_REQUEST_ISSUED", "FOLLOW_UP_DONE", "CANCELLED"],
  IMAGING_REQUEST_ISSUED: ["PREP_SENT", "CANCELLED"],
  PREP_SENT: ["SCAN_ATTENDED", "CANCELLED"],
  SCAN_ATTENDED: ["REPORT_RECEIVED"],
  REPORT_RECEIVED: ["FOLLOW_UP_DONE"],
  FOLLOW_UP_DONE: [],
  EMERGENCY_REDIRECTED: [],
  NO_SAFE_SUGGESTION: [],
  CANCELLED: [],
};

export function canTransitionJourney(from: JourneyStage, to: JourneyStage): boolean {
  return allowedJourneyTransitions[from].includes(to);
}

export function transitionJourney(from: JourneyStage, to: JourneyStage): JourneyStage {
  if (!canTransitionJourney(from, to)) {
    throw new AppError(
      "INVALID_JOURNEY_TRANSITION",
      `Journey cannot move from ${from} to ${to}.`,
    );
  }

  return to;
}
