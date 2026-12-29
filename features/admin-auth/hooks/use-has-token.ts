"use client";

import { useSyncExternalStore } from "react";
import Cookies from "js-cookie";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";

/**
 * Reads the admin auth cookie after mount.
 *
 * `js-cookie` cannot see cookies during SSR, so reading it in render makes the
 * server HTML and the first client render disagree (React hydration error
 * #418). This hook returns `null` on the server and during hydration, then the
 * real boolean value on the client.
 */
const subscribe = () => () => {};
const getSnapshot = () => !!Cookies.get(ADMIN_AUTH_COOKIE);
const getServerSnapshot = () => null;

export function useHasToken(): boolean | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
