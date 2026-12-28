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

/** True when a server-provided deadline timestamp is in the past. */
export function isSlaDeadlinePassed(deadline?: string | null) {
  if (!deadline) return false;
  const time = new Date(deadline).getTime();
  return !Number.isNaN(time) && time <= Date.now();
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

/** sady: محدودیت‌های کاراکتر فیلدهای هویتی/تماس */
export const FIELD_LIMITS = {
  mobile: 11,
  landline: 11,
  extension: 5,
  nationalCode: 10,
  nationalId: 11,
  economicCode: 14,
  postalCode: 10,
} as const;

export const MOBILE_PATTERN = /^09\d{9}$/;
export const LANDLINE_PATTERN = /^0\d{9,10}$/;
export const PHONE_PATTERN = /^(09\d{9}|0\d{9,10})$/;
export const NATIONAL_CODE_PATTERN = /^\d{10}$/;
export const NATIONAL_ID_PATTERN = /^\d{11}$/;
export const POSTAL_CODE_PATTERN = /^\d{10}$/;

/** sady: فقط رقم (تبدیل ارقام فارسی/عربی به لاتین) با محدودیت طول اختیاری */
export function onlyDigits(value: string, maxLength?: number) {
  const digits = toEnglishDigits(value).replace(/\D/g, "");
  return maxLength ? digits.slice(0, maxLength) : digits;
}

/** sady: محدودیت‌های فیلدهای بانکی */
export const BANK_ACCOUNT_PATTERN = /^\d{1,16}$/;
export const CARD_NUMBER_PATTERN = /^\d{16}$/;
export const SHEBA_DIGITS_PATTERN = /^\d{24}$/;
export const SHEBA_PATTERN = /^IR\d{24}$/;

/** sady: فقط ۲۴ رقم شبا (بدون IR) */
export function shebaDigits(value: string | null | undefined) {
  const raw = toEnglishDigits(String(value ?? ""))
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^IR/, "");
  return raw.replace(/\D/g, "").slice(0, 24);
}

/** sady: مقدار کامل شبای قابل ذخیره/کپی با پیشوند ثابت IR */
export function normalizeSheba(value: string | null | undefined) {
  const digits = shebaDigits(value);
  return digits ? `IR${digits}` : "";
}
