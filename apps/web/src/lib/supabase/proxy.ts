import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveAppRole, type AppRole } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "./config";

export interface SessionUpdate {
  response: NextResponse;
  role: AppRole | null;
}

export async function updateSession(request: NextRequest): Promise<SessionUpdate> {
  if (!isSupabaseConfigured()) return { response: NextResponse.next({ request }), role: null };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return { response: NextResponse.next({ request }), role: null };

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  let role: AppRole | null = null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (!error && data?.claims) role = resolveAppRole(data.claims.app_metadata);
  } catch {
    // Authentication lookups fail closed at data access routes.
  }
  return { response, role };
}
