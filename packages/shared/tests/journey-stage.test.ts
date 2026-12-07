import { describe, expect, it } from "vitest";
import {
  allowedJourneyTransitions,
  AppError,
  canTransitionJourney,
  journeyStages,
  transitionJourney,
  type JourneyStage,
} from "../src/index";

const validTransitions = Object.entries(allowedJourneyTransitions).flatMap(
  ([from, targets]) => targets.map((to) => [from as JourneyStage, to] as const),
);

const invalidTransitions = journeyStages.flatMap((from) =>
  journeyStages
    .filter((to) => !canTransitionJourney(from, to))
    .map((to) => [from, to] as const),
);

describe("journey transitions", () => {
  it.each(validTransitions)("allows %s -> %s", (from, to) => {
    expect(transitionJourney(from, to)).toBe(to);
  });

  it.each(invalidTransitions)("rejects %s -> %s with a typed error", (from, to) => {
    try {
      transitionJourney(from, to);
      throw new Error("Expected an invalid transition to throw.");
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(AppError);
      expect(error).toMatchObject({ code: "INVALID_JOURNEY_TRANSITION" });
    }
  });

  it("keeps terminal and side states closed", () => {
    for (const stage of ["FOLLOW_UP_DONE", "EMERGENCY_REDIRECTED", "NO_SAFE_SUGGESTION", "CANCELLED"] as const) {
      expect(allowedJourneyTransitions[stage]).toEqual([]);
    }
  });
});
