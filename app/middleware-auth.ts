import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Optional: Soft guard to redirect unauthenticated users accessing /admin directly on edge.
export function adminGuardMiddleware(request: NextRequest) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/admin") && url.pathname !== "/admin/login") {
    // Rely on client-side redirect if no supabase cookie is available
    const hasAuthCookie = request.cookies.get("sb:token") || request.cookies.get("sb-access-token");
    if (!hasAuthCookie) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }
  return NextResponse.next();
}


