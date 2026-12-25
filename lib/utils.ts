import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converts Persian (۰-۹), Arabic-Indic (٠-٩), and fullwidth (０-９) digits to
 * ASCII (e.g. "۱۴۰۵/۰۲/۱۲" → "1405/02/12"). Matches the backend contract in
 * `docs/digit-normalization.md`.
 */
export function toEnglishDigits(value: string) {
  return value.replace(/[\u06F0-\u06F9\u0660-\u0669\uFF10-\uFF19]/g, (digit) => {
    const code = digit.charCodeAt(0)
    if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0)
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660)
    return String(code - 0xff10)
  })
}

/**
 * Strips every non-digit character (separators, currency, decimals) so the
 * raw value can be sent to the backend untouched. Display only — the
 * separator is never persisted (e.g. "175,000.00" → "175000").
 */
export function parsePrice(value: string) {
  return toEnglishDigits(value).split(".")[0].replace(/\D/g, "")
}

/** Groups a raw price with thousands separators for display (e.g. 175000 → "175,000"). */
export function formatPrice(value: string | number | null | undefined) {
  if (value == null) return ""
  const digits = parsePrice(String(value))
  return digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""
}

/**
 * sady: نمایش تمیز اعداد اعشاری API بدون صفرهای اضافی انتهایی
 * (مثلاً "1.0000" → "1" و "1.5000" → "1.5").
 */
export function formatQuantity(value: string | number | null | undefined) {
  if (value == null || value === "") return ""
  const parsed = Number(value)
  return Number.isNaN(parsed) ? String(value) : String(parsed)
}

/** Formats a second count as `HH:MM:SS`. */
export function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  return [hours, minutes, remainder]
    .map((part) => String(part).padStart(2, "0"))
    .join(":")
}

/** Last path segment of a URL, used as a fallback file name. */
export function fileNameFromUrl(url?: string | null) {
  if (!url) return ""
  const segment = url.split("?")[0].split("#")[0].split("/").pop() ?? ""
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/** Extracts the backend validation message from an axios error. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "خطایی رخ داد. دوباره تلاش کنید."
) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || fallback
  )
}

const CRM_EMAIL_SUFFIX = "@crm.local"

/**
 * Auto-generated `@crm.local` emails are placeholders — treat them as empty
 * for display and inputs (frontend-only).
 */
export function sanitizeEmail(email?: string | null) {
  if (!email) return ""
  return email.trim().toLowerCase().endsWith(CRM_EMAIL_SUFFIX) ? "" : email
}
