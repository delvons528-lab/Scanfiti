export const appRoles = [
  "PATIENT",
  "RADIOGRAPHER",
  "RADIOLOGIST",
  "CLINICAL_REVIEWER",
  "ADMIN",
] as const;

export type AppRole = typeof appRoles[number];

export const staffRoles = ["RADIOGRAPHER", "RADIOLOGIST", "CLINICAL_REVIEWER", "ADMIN"] as const;
export type StaffRole = typeof staffRoles[number];

export function resolveAppRole(appMetadata: unknown): AppRole {
  if (typeof appMetadata !== "object" || appMetadata === null || Array.isArray(appMetadata)) return "PATIENT";
  const role = (appMetadata as Record<string, unknown>).role;
  return appRoles.find((candidate) => candidate === role) ?? "PATIENT";
}

export function isStaffRole(role: AppRole): role is StaffRole {
  return staffRoles.some((candidate) => candidate === role);
}
