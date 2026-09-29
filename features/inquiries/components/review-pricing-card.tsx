"use client";

import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { InquirySupplier } from "../types";

interface ReviewPricingCardProps {
  inquirySupplier: InquirySupplier;
  /** Renders the approval radio on the right (step 3). */
  selectable?: boolean;
  /** Disables the radio (e.g. supplier has not submitted pricing). */
  selectDisabled?: boolean;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
}

/**
 * Read-only supplier pricing summary used by the "بررسی شرایط تامین" tab and
 * the تایید قیمت کالا page (with an approval radio).
 */
export function ReviewPricingCard({
  inquirySupplier,
  selectable = false,
  selectDisabled = false,
  selected = false,
  onSelect,
}: ReviewPricingCardProps) {
  const supplier = inquirySupplier.supplier;
  const pricing = inquirySupplier.pricing;
  const specialistName = inquirySupplier.specialist?.full_name ?? "—";
  const rating =
    inquirySupplier.rating != null ? `امتیاز: ${inquirySupplier.rating}` : null;
  const offeredPrice =
    pricing?.offered_price != null
      ? `${formatPrice(pricing.offered_price)} ریال`
      : "—";
  const priceTtl = pricing?.price_ttl ?? "—";
  const leadTimeRanges = pricing?.lead_time_ranges ?? [];
  const notSuppliable = pricing?.can_supply === false;

  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-3">
          {selectable && (
            <input
              type="radio"
              checked={selected}
              disabled={selectDisabled}
              onChange={(e) => onSelect?.(e.target.checked)}
              className="h-4 w-4 border-gray-300 text-main-600 focus:ring-main-500"
              aria-label={`انتخاب ${supplier?.name ?? ""}`}
            />
          )}
          <div className="flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-gray-900">
                {supplier?.name ?? `تامین‌کننده #${inquirySupplier.supplier_id}`}
              </p>
              {inquirySupplier.inquiries_enabled != null && (
                <Badge tone={inquirySupplier.inquiries_enabled ? "green" : "gray"}>
                  {inquirySupplier.inquiries_enabled ? "استعلام فعال" : "استعلام غیرفعال"}
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-500">کارشناس تامین: {specialistName}</p>
          </div>
        </div>

        {rating && <span className="text-xs text-gray-600">{rating}</span>}

        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-gray-700">قیمت ادهایی: {offeredPrice}</span>
          <span className="text-xs text-gray-500">
            اعتبار قیمت (Price TTL): {priceTtl}
          </span>
        </div>
      </div>

      <div className="border-t border-gray-100 px-4 py-3">
        {notSuppliable ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            این تامین‌کننده امکان تامین کالا را ندارد.
            {pricing?.not_suppliable_reason
              ? ` دلیل: ${pricing.not_suppliable_reason}`
              : ""}
          </p>
        ) : leadTimeRanges.length === 0 ? (
          <p className="text-xs text-gray-400">زمان آماده‌سازی ثبت نشده است.</p>
        ) : (
          <div className="flex flex-col items-end gap-2">
            <p className="text-xs font-semibold text-gray-700">زمان آماده‌سازی</p>
            <div className="grid grid-cols-2 gap-2">
              {leadTimeRanges.map((r, i) => (
                <div
                  key={r.id ?? i}
                  className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700"
                >
                  تا {r.max_quantity}: زمان عادی: {r.normal_days} روز
                  <span className="mx-1">|</span>
                  زمان VIP: {r.vip_days} روز
                </div>
              ))}
            </div>
          </div>
        )}

        {pricing?.notes && (
          <p className="mt-2 text-xs text-gray-600">
            توضیحات کارشناس: {pricing.notes}
          </p>
        )}
      </div>
    </div>
  );
}