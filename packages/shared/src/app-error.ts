export type AppErrorCode =
  | "INVALID_JOURNEY_TRANSITION"
  | "INVALID_ASSESSMENT_INPUT"
  | "INVALID_EMERGENCY_CHECK";

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}
