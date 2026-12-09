import { NextResponse, type NextRequest } from "next/server";
import { getCompletedAssessment } from "@/lib/assessment/service";
import { logger } from "@/lib/logger";
import { getVerifiedUser } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function noStoreJson(body: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  return NextResponse.json(body, { ...init, headers });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (id.length > 128) return noStoreJson({ message: "Saved result not found." }, { status: 404 });

  let ownerAuthId: string | null = null;
  try {
    ownerAuthId = (await getVerifiedUser())?.id ?? null;
  } catch {
    // A guest reference remains usable if the optional auth provider is unavailable.
  }

  try {
    const assessment = await getCompletedAssessment(id, ownerAuthId);
    if (!assessment) return noStoreJson({ message: "Saved result not found." }, { status: 404 });
    return noStoreJson(assessment);
  } catch {
    logger.error({ event: "assessment_retrieval_failed" }, "Saved result could not be retrieved.");
    return noStoreJson({ message: "Saved result is temporarily unavailable." }, { status: 503 });
  }
}
