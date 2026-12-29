"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Loader2 } from "lucide-react";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";
import { adminAuthService } from "@/features/admin-auth/services/admin-auth.service";

/**
 * Client-side replacement for the old proxy /login -> /dashboard redirect.
 *
 * The proxy can no longer bounce /login to /dashboard based on cookie
 * presence alone: a stale/revoked token (e.g. after a server remigration)
 * would loop forever between /login and /dashboard. Instead, when a token
 * exists we validate it against /me:
 *   - valid   -> redirect to /dashboard
 *   - invalid -> the 401 interceptor clears the cookie, we show the form
 *
 * The cookie is checked in an effect (not in the initial state) so the first
 * client render matches the server HTML and does not trigger hydration errors.
 */
export function AdminLoginRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!Cookies.get(ADMIN_AUTH_COOKIE)) return;

    let cancelled = false;
    setChecking(true);

    adminAuthService
      .getCurrentAdmin()
      .then(() => {
        if (!cancelled) router.replace("/dashboard");
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return <>{children}</>;
}
