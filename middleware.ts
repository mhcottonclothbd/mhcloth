import { adminGuardMiddleware } from "@/app/middleware-auth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Middleware for adding security headers to all requests
 * Replaces Clerk authentication middleware with basic security
 */
export function middleware(request: NextRequest) {
  // Run soft admin guard first
  const guard = adminGuardMiddleware(request);
  if ((guard as any)?.headers?.get?.("location")) return guard; // avoid .redirected property in edge runtime
  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
