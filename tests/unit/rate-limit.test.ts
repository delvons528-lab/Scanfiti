import { describe, expect, it } from "vitest";
import { getClientRateLimitKey, InMemoryRateLimiter } from "@/lib/rate-limit";

describe("InMemoryRateLimiter", () => {
  it("allows the configured number of requests, then reports a retry time", () => {
    let now = 10_000;
    const limiter = new InMemoryRateLimiter(2, 60_000, () => now);
    expect(limiter.check("client-a")).toEqual({ allowed: true, remaining: 1 });
    expect(limiter.check("client-a")).toEqual({ allowed: true, remaining: 0 });
    expect(limiter.check("client-a")).toEqual({ allowed: false, retryAfterSeconds: 60 });
    now += 60_001;
    expect(limiter.check("client-a")).toEqual({ allowed: true, remaining: 1 });
  });

  it("tracks clients separately and handles empty identifiers", () => {
    const limiter = new InMemoryRateLimiter(1, 1_000, () => 5_000);
    expect(limiter.check("a").allowed).toBe(true);
    expect(limiter.check("b").allowed).toBe(true);
    expect(limiter.check("").allowed).toBe(true);
    expect(getClientRateLimitKey("198.51.100.4, 10.0.0.2", null)).toBe("198.51.100.4");
    expect(getClientRateLimitKey("proxy", " 198.51.100.8 ")).toBe("198.51.100.8");
    expect(getClientRateLimitKey(null, null)).toBe("unknown-client");
  });
});
