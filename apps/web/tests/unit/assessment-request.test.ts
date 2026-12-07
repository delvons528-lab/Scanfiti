import { describe, expect, it } from "vitest";
import { isSameOrigin } from "@/lib/assessment/request";

describe("assessment request origin validation", () => {
  it("allows the origin matching the request host behind a local proxy", () => {
    const request = new Request("http://localhost:3001/api/assessments", {
      headers: { host: "127.0.0.1:3001", origin: "http://127.0.0.1:3001" },
    });
    expect(isSameOrigin(request)).toBe(true);
  });

  it("rejects a cross-origin submission", () => {
    const request = new Request("http://localhost:3001/api/assessments", {
      headers: { host: "127.0.0.1:3001", origin: "https://attacker.example" },
    });
    expect(isSameOrigin(request)).toBe(false);
  });

  it("allows requests without an Origin header and rejects malformed origins", () => {
    expect(isSameOrigin(new Request("http://localhost/api/assessments"))).toBe(true);
    const request = new Request("http://localhost/api/assessments", { headers: { origin: "not a url" } });
    expect(isSameOrigin(request)).toBe(false);
  });
});
