import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || undefined);

const normalizedEmailSchema = z.string().trim().toLowerCase().email().max(254);

const kenyanPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => value === "" || /^(?:\+254|0)(?:7\d{8}|1\d{8})$/.test(value), {
    message: "Enter a Kenyan number such as +254 7XX XXX XXX, 07XX XXX XXX or 01XX XXX XXX.",
  })
  .transform((value) => {
    if (!value) return undefined;
    return value.startsWith("+254") ? value : `+254${value.slice(1)}`;
  });

export const waitlistSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: normalizedEmailSchema,
  phone: kenyanPhoneSchema.optional().transform((value) => value || undefined),
  role: z.enum(["PATIENT", "RADIOGRAPHER_RADIOLOGIST", "DIAGNOSTIC_CENTER", "OTHER"]),
  city: optionalText(100),
  consent: z.boolean().refine((value) => value, { message: "Please agree before joining the waitlist." }),
  website: z.string().max(500).optional().default(""),
  source: optionalText(100),
  utmSource: optionalText(100),
  utmMedium: optionalText(100),
  utmCampaign: optionalText(100),
  utmTerm: optionalText(100),
  utmContent: optionalText(100),
});

export type WaitlistFormValues = z.input<typeof waitlistSchema>;
export type WaitlistInput = z.output<typeof waitlistSchema>;

export function normalizeKenyanPhone(phone: string | undefined): string | undefined {
  const result = kenyanPhoneSchema.safeParse(phone ?? "");
  return result.success ? result.data : undefined;
}

export function isHoneypotSubmission(value: unknown): boolean {
  if (typeof value !== "object" || value === null || !("website" in value)) return false;
  const website = value.website;
  return typeof website === "string" && website.trim().length > 0;
}
