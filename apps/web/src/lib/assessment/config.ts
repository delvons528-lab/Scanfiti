export const ASSESSMENT_PUBLIC_ENV = "ASSESSMENT_PUBLIC";

export function isAssessmentPublic(): boolean {
  const setting = process.env.ASSESSMENT_PUBLIC;
  if (setting === "true") return true;
  if (setting === "false") return false;

  // Let developers preview the provisional assessment locally. Production and
  // test environments remain closed unless explicitly enabled.
  return process.env.NODE_ENV === "development";
}
