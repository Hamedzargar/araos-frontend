// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(ADMIN_AUTH_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute = pathname.startsWith("/dashboard");

  // Redirect guest from protected routes to login
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // NOTE: We intentionally do NOT redirect /login -> /dashboard based on
  // cookie presence alone. A stale/revoked token (e.g. after a server
  // remigration) would otherwise bounce between /login and /dashboard
  // forever: the proxy sends /login -> /dashboard, the client /me probe
  // gets 401 and sends /dashboard -> /login. The login page validates the
  // token client-side instead (see AdminLoginRedirect).

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
