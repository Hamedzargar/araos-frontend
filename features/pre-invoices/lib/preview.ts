// features/pre-invoices/lib/preview.ts
import { toEnglishDigits } from "@/lib/utils";
import type { PreviewItemResult } from "../types";

/** Orders two Jalali `Y/M/D` strings (non-padded tolerated) without calendar math. */
function compareJalali(a: string, b: string): number {
  const toNumber = (value: string) => {
    const [y, m, d] = toEnglishDigits(value).split("/").map(Number);
    return y * 10000 + m * 100 + d;
  };
  return toNumber(a) - toNumber(b);
}

/**
 * Blocking message for a preview line, or `null` when the line is clear.
 * Mirrors the backend's block-checkout rule (see the preview contract).
 */
export function previewBlockMessage(
  result: PreviewItemResult | undefined
): string | null {
  if (!result) return null;

  if (result.below_moq) {
    return `تعداد کمتر از حداقل سفارش (${result.required_moq}) است.`;
  }
  if (result.missing_pricing) {
    return "قیمت فروش برخی اقلام ثبت نشده است.";
  }
  if (result.exceeds_capacity) {
    return "ظرفیت تأمین‌کننده برای این تعداد کافی نیست.";
  }
  if (result.missing_lead_time) {
    return "هیچ سطح تأمینی از این تعداد پشتیبانی نمی‌کند.";
  }
  if (result.missing_process_time) {
    return "زمان مونتاژ این محصول ثبت نشده است.";
  }
  if (result.over_horizon && result.unavailable_reason === "no_slots") {
    return "هیچ شیفت تولیدی باز نشده است.";
  }
  if (result.over_horizon && result.unavailable_reason === "capacity_exhausted") {
    return "ظرفیت تولید در بازهٔ پیش‌بینی تکمیل است.";
  }
  if (result.over_horizon) {
    return "تاریخ تولید در بازهٔ پیش‌بینی ممکن نیست.";
  }

  return null;
}

/** A line blocks checkout when it's missing or carries any blocking flag. */
export function isPreviewBlocked(
  result: PreviewItemResult | undefined
): boolean {
  return !result || previewBlockMessage(result) !== null;
}

/**
 * The API only yields a meaningful `earliest_date` when the materials can be
 * secured. When a line is blocked by a supplier / lead-time problem the
 * returned date is not trustworthy (the API may echo today), so treat it as
 * absent — the line is blocked by `previewBlockMessage` instead.
 */
export function usableEarliestDate(
  result: PreviewItemResult | undefined
): string | null {
  if (!result?.earliest_date) return null;
  if (
    result.exceeds_capacity ||
    result.missing_lead_time ||
    result.over_horizon
  ) {
    return null;
  }
  return result.earliest_date;
}

/**
 * Message when the chosen delivery date is before the line's `earliest_date`,
 * or `null` when it is valid (or no date/bound is available yet).
 */
export function deliveryDateError(
  result: PreviewItemResult | undefined,
  deliveryDate: string | undefined
): string | null {
  const earliest = usableEarliestDate(result);
  if (!earliest || !deliveryDate) return null;
  if (compareJalali(deliveryDate, earliest) < 0) {
    return `تاریخ تحویل نمی‌تواند قبل از ${earliest} باشد.`;
  }
  return null;
}
