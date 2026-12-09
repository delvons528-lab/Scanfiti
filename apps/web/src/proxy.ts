import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isStaffRole } from "@/lib/auth/roles";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, role } = await updateSession(request);
  if (!request.nextUrl.pathname.startsWith("/staff") || isStaffRole(role ?? "PATIENT")) return response;

  const destination = request.nextUrl.clone();
  destination.pathname = "/account";
  destination.search = role ? "?staffAccess=denied" : `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
  const redirect = NextResponse.redirect(destination);
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)"],
};
