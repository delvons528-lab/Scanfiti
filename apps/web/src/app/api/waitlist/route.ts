import { NextResponse, type NextRequest } from "next/server";
import { CONSENT_VERSION } from "@/lib/copy";
import { getEmailSender } from "@/lib/email/sender";
import { getClientRateLimitKey, waitlistRateLimiter } from "@/lib/rate-limit";
import { getWaitlistRepository } from "@/lib/repositories";
import { isHoneypotSubmission, waitlistSchema } from "@/lib/validation/waitlist";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Please check the form and try again." }, { status: 400 });
  }

  if (isHoneypotSubmission(payload)) {
    return NextResponse.json({ message: "Thanks — you're on the list." }, { status: 200 });
  }

  const rateLimitKey = getClientRateLimitKey(
    request.headers.get("x-forwarded-for"),
    request.headers.get("x-real-ip"),
  );
  const rateLimit = waitlistRateLimiter.check(rateLimitKey);
  if (!rateLimit.allowed) {
    return NextResponse.json({ message: "Please wait a moment before trying again." }, {
      status: 429,
      headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
    });
  }

  const parsed = waitlistSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Please check the form and try again." }, { status: 400 });
  }

  const values = parsed.data;
  const entry = {
    name: values.name,
    email: values.email,
    phone: values.phone,
    role: values.role,
    city: values.city,
    consentVersion: CONSENT_VERSION,
    consentAt: new Date(),
    source: values.source,
    utmSource: values.utmSource,
    utmMedium: values.utmMedium,
    utmCampaign: values.utmCampaign,
    utmTerm: values.utmTerm,
    utmContent: values.utmContent,
  };

  try {
    const repository = await getWaitlistRepository();
    await repository.add(entry);
  } catch {
    return NextResponse.json({ message: "We couldn’t submit your details just now. Please try again in a moment." }, { status: 503 });
  }

  try {
    await getEmailSender().sendWaitlistConfirmation(values.email);
  } catch {
    console.error("Waitlist confirmation email delivery failed.");
  }

  return NextResponse.json({ message: "Thanks — you're on the list." }, { status: 200 });
}
