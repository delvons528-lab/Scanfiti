import pino, { type DestinationStream, type Logger } from "pino";

export const sensitiveLogPaths = [
  "body",
  "req.body",
  "request.body",
  "assessment",
  "assessmentInput",
  "symptomInterview",
  "safetyScreen",
  "profile",
  "chiefComplaint",
  "ruleTrace",
  "input",
  "err.input",
  "err.issues[*].input",
  "req.headers.authorization",
  "req.headers.cookie",
] as const;

export function createAppLogger(destination?: DestinationStream): Logger {
  return pino({
    level: process.env.LOG_LEVEL ?? "info",
    redact: { paths: [...sensitiveLogPaths], remove: true },
  }, destination);
}

export const logger = createAppLogger();
