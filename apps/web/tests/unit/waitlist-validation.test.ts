import { describe, expect, it } from "vitest";
import { normalizeKenyanPhone, waitlistSchema } from "@/lib/validation/waitlist";

const validEntry = {
  name: "Amina Mwangi",
  email: "  AMINA@example.com ",
  phone: "+254 712 345 678",
  role: "PATIENT",
  city: "Nairobi",
  consent: true,
};

describe("waitlistSchema", () => {
  it.each([
    ["+254 712 345 678", "+254712345678"],
    ["0712 345 678", "+254712345678"],
    ["0112-345-678", "+254112345678"],
    ["+254 (112) 345-678", "+254112345678"],
  ])("normalizes Kenyan number %s", (phone, expected) => {
    const parsed = waitlistSchema.safeParse({ ...validEntry, phone });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.phone).toBe(expected);
  });

  it.each(["0712 345 67", "+254 612 345 678", "254712345678", "12345", "0712-ABC-6789"])("rejects invalid Kenyan number %s", (phone) => {
    expect(waitlistSchema.safeParse({ ...validEntry, phone }).success).toBe(false);
  });

  it("trims names and lowercases email addresses", () => {
    const parsed = waitlistSchema.parse(validEntry);
    expect(parsed.name).toBe("Amina Mwangi");
    expect(parsed.email).toBe("amina@example.com");
  });

  it("accepts an empty optional phone number", () => {
    const parsed = waitlistSchema.safeParse({ ...validEntry, phone: "" });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.phone).toBeUndefined();
  });

  it("requires consent and a valid email", () => {
    expect(waitlistSchema.safeParse({ ...validEntry, consent: false }).success).toBe(false);
    expect(waitlistSchema.safeParse({ ...validEntry, email: "not-an-email" }).success).toBe(false);
  });

  it("returns undefined from the phone helper for invalid values", () => {
    expect(normalizeKenyanPhone("bad phone")).toBeUndefined();
    expect(normalizeKenyanPhone(undefined)).toBeUndefined();
  });
});
