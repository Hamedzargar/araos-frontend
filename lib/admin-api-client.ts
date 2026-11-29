// lib/admin-api-client.ts
import axios from "axios";
import Cookies from "js-cookie";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";

export const adminApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/",
  headers: {
    Accept: "application/json",
  },
});

// Request Interceptor: Attach Admin Bearer token from Cookie
adminApiClient.interceptors.request.use((config) => {
  const token = Cookies.get(ADMIN_AUTH_COOKIE);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Endpoints whose 401 responses must not kill the session globally:
// - login: wrong credentials should stay on the form, not eject the user
// NOTE: /admin/auth/me is intentionally NOT exempt. An invalid/expired token
// on the session probe MUST exit immediately (clear cookie + go to /login)
// instead of leaving a stale cookie that keeps the dashboard bouncing on 401s.
const AUTH_EXEMPT_PATHS = ["/admin/auth/login"];

// Prevents multiple concurrent 401s from issuing repeated hard navigations.
let authRedirectInFlight = false;

// Response Interceptor: Handle Admin Token Expiration (401)
adminApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string | undefined = error.config?.url;

    if (
      status === 401 &&
      url &&
      !AUTH_EXEMPT_PATHS.some((path) => url.includes(path))
    ) {
      // Clear admin token if expired or revoked. Explicit path "/" guarantees
      // removal even if the page that set the cookie used a different path.
      Cookies.remove(ADMIN_AUTH_COOKIE, { path: "/" });
      Cookies.remove(ADMIN_AUTH_COOKIE);
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login") &&
        !authRedirectInFlight
      ) {
        authRedirectInFlight = true;
        window.location.replace("/login");
      }
    }

    // A 403 means the permission changed or the department context is wrong.
    // Notify the app so it can refresh the effective permission payload.
    if (status === 403 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("admin-permission-changed"));
    }

    return Promise.reject(error);
  }
);
