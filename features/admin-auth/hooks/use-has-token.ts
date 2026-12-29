"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";

/**
 * Reads the admin auth cookie after mount.
 *
 * `js-cookie` cannot see cookies during SSR, so reading it in render makes the
 * server HTML and the first client render disagree (React hydration error
 * #418). This hook starts as `null` on both sides and resolves after mount.
 */
export function useHasToken(): boolean | null {
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useEffect(() => {
    setHasToken(!!Cookies.get(ADMIN_AUTH_COOKIE));
  }, []);

  return hasToken;
}
