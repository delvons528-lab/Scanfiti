export const ASSESSMENT_PUBLIC_ENV = "ASSESSMENT_PUBLIC";

export function isAssessmentPublic(): boolean {
  if (process.env.NODE_ENV === "production") return false;

  const setting = process.env.ASSESSMENT_PUBLIC;
  if (setting === "true") return true;
  if (setting === "false") return false;

  // Let developers preview the provisional assessment locally. Tests require
  // an explicit opt-in so route behavior is predictable.
  return process.env.NODE_ENV === "development";
}
