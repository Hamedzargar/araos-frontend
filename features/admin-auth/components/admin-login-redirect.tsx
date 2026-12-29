"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { adminAuthService } from "@/features/admin-auth/services/admin-auth.service";
import { useHasToken } from "@/features/admin-auth/hooks/use-has-token";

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
 * The cookie is checked after mount (not in the initial state) so the first
 * client render matches the server HTML and does not trigger hydration errors.
 */
export function AdminLoginRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasToken = useHasToken();
  const [resolved, setResolved] = useState(false);
  const checking = hasToken === true && !resolved;

  useEffect(() => {
    if (hasToken !== true) return;

    let cancelled = false;

    adminAuthService
      .getCurrentAdmin()
      .then(() => {
        if (!cancelled) router.replace("/dashboard");
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setResolved(true);
      });

    return () => {
      cancelled = true;
    };
  }, [hasToken, router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return <>{children}</>;
}
