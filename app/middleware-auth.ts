/* cSpell:ignore mhsecuredashbordadmin */
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Guard: require admin_session cookie for /admin routes
export function adminGuardMiddleware(request: NextRequest) {
  const url = new URL(request.url);
  // Support secure alias path that rewrites to /admin
  const isAdminPath =
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/mhsecuredashbordadmin");
  if (!isAdminPath) return NextResponse.next();

  const hasSession = Boolean(request.cookies.get("admin_session")?.value);
  const isLoginPath =
    url.pathname.startsWith("/admin/login") ||
    url.pathname.startsWith("/mhsecuredashbordadmin/login");

  if (!hasSession && !isLoginPath) {
    // Redirect to the aliased login path for consistency
    return NextResponse.redirect(new URL("/mhsecuredashbordadmin/login", request.url));
  }
  return NextResponse.next();
}


