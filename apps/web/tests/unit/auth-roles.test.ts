import { describe, expect, it } from "vitest";
import { appRoles, resolveAppRole } from "@/lib/auth/roles";

describe("application roles", () => {
  it("defaults new accounts to patient", () => {
    expect(resolveAppRole(null)).toBe("PATIENT");
    expect(resolveAppRole({})).toBe("PATIENT");
    expect(resolveAppRole({ role: "UNKNOWN", user_metadata: { role: "ADMIN" } })).toBe("PATIENT");
  });

  it("accepts only recognized server-managed app metadata roles", () => {
    for (const role of appRoles) expect(resolveAppRole({ role })).toBe(role);
  });
});
