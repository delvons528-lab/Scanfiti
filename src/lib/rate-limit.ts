type RateLimitState = { timestamps: number[] };

export type RateLimitResult = { allowed: true; remaining: number } | { allowed: false; retryAfterSeconds: number };

export class InMemoryRateLimiter {
  private readonly clients = new Map<string, RateLimitState>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  check(clientId: string): RateLimitResult {
    const currentTime = this.now();
    const threshold = currentTime - this.windowMs;
    const state = this.clients.get(clientId) ?? { timestamps: [] };
    state.timestamps = state.timestamps.filter((timestamp) => timestamp > threshold);

    if (state.timestamps.length >= this.limit) {
      const oldestRequest = state.timestamps[0] ?? currentTime;
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((oldestRequest + this.windowMs - currentTime) / 1000)) };
    }

    state.timestamps.push(currentTime);
    this.clients.set(clientId, state);
    return { allowed: true, remaining: this.limit - state.timestamps.length };
  }
}

const globalForRateLimit = globalThis as typeof globalThis & { scanfitiWaitlistRateLimiter?: InMemoryRateLimiter };

export const waitlistRateLimiter = globalForRateLimit.scanfitiWaitlistRateLimiter ?? new InMemoryRateLimiter(5, 60_000);

if (process.env.NODE_ENV !== "production") globalForRateLimit.scanfitiWaitlistRateLimiter = waitlistRateLimiter;

export function getClientRateLimitKey(forwardedFor: string | null, realIp: string | null): string {
  const candidate = realIp?.trim() || forwardedFor?.split(",")[0]?.trim();
  return candidate || "unknown-client";
}
