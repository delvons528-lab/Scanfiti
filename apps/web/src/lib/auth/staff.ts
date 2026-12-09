import type { User } from "@supabase/supabase-js";
import { isStaffRole, resolveAppRole, type AppRole, type StaffRole } from "./roles";
import { getVerifiedUser } from "@/lib/supabase/server";

export interface StaffSession {
  user: User;
  role: StaffRole;
}

export class StaffAccessError extends Error {
  constructor(readonly status: 401 | 403) {
    super(status === 401 ? "Authentication required." : "Staff access required.");
    this.name = "StaffAccessError";
  }
}

export async function getStaffSession(): Promise<StaffSession | null> {
  const user = await getVerifiedUser();
  if (!user) return null;
  const role: AppRole = resolveAppRole(user.app_metadata);
  return isStaffRole(role) ? { user, role } : null;
}

export async function requireStaffRole(allowedRoles: readonly StaffRole[]): Promise<StaffSession> {
  const user = await getVerifiedUser();
  if (!user) throw new StaffAccessError(401);
  const role = resolveAppRole(user.app_metadata);
  if (!isStaffRole(role) || !allowedRoles.includes(role)) throw new StaffAccessError(403);
  return { user, role };
}
