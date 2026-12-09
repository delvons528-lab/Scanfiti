import { NextResponse, type NextRequest } from "next/server";
import { getPatientRecommendation } from "@/lib/staff/recommendations";
import { makeRecommendationPdf } from "@/lib/staff/recommendation-pdf";
import { getVerifiedUser } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

export async function GET(_request: NextRequest, context: RouteContext<"/api/assessments/[id]/recommendation.pdf">) {
  const { id } = await context.params;
  if (id.length > 128) return json({ message: "Recommendation not found." }, 404);
  try {
    let ownerAuthId: string | null = null;
    try { ownerAuthId = (await getVerifiedUser())?.id ?? null; } catch { /* Guest access remains valid. */ }
    const recommendation = await getPatientRecommendation(id, ownerAuthId);
    if (!recommendation) return json({ message: "Recommendation not found." }, 404);
    const pdf = makeRecommendationPdf({
      caseId: recommendation.caseId,
      requestId: recommendation.id,
      modality: recommendation.recommendedModality!,
      protocol: recommendation.protocol!,
      contrastRequired: recommendation.contrastRequired!,
      urgency: recommendation.urgency,
      preparation: recommendation.preparation,
      referralRequired: recommendation.referralRequired,
      clinicianName: recommendation.clinicianName!,
      clinicianLicenseNumber: recommendation.clinicianLicenseNumber!,
      signedAt: recommendation.signedAt!,
      contentSignature: recommendation.contentSignature!,
      verificationToken: recommendation.verificationToken,
    });
    const body = new Uint8Array(pdf.byteLength);
    body.set(pdf);
    return new Response(body.buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="scanfiti-imaging-recommendation.pdf"',
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return json({ message: "Recommendation is temporarily unavailable." }, 503);
  }
}
