import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const accountUrl = new URL("/account", request.url);
  if (!isSupabaseConfigured()) {
    accountUrl.searchParams.set("auth", "unavailable");
    return NextResponse.redirect(accountUrl);
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    accountUrl.searchParams.set("auth", "confirmation-failed");
    return NextResponse.redirect(accountUrl);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    accountUrl.searchParams.set("auth", error ? "confirmation-failed" : "confirmed");
  } catch {
    accountUrl.searchParams.set("auth", "confirmation-failed");
  }
  return NextResponse.redirect(accountUrl);
}
