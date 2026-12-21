"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { InquirySupplier } from "../types";
import { QuoteHistoryModal } from "./quote-history-modal";
import { SupplierStatusBadge } from "./supplier-status-badge";

interface ReviewPricingCardProps {
  inquirySupplier: InquirySupplier;
  /** Product id — enables the quote-history action when provided. */
  productId?: number;
  productName?: string;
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
  productId,
  productName,
  selectable = false,
  selectDisabled = false,
  selected = false,
  onSelect,
}: ReviewPricingCardProps) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const supplier = inquirySupplier.supplier;
  const pricing = inquirySupplier.pricing;
  const assignedAdminName = inquirySupplier.assigned_admin?.full_name ?? "—";
  const rating =
    inquirySupplier.rating != null ? `امتیاز: ${inquirySupplier.rating}` : null;
  const offeredPrice =
    pricing?.offered_price != null
      ? `${formatPrice(pricing.offered_price)} ریال`
      : "—";
  const priceTtl = pricing?.price_ttl ?? "—";
  const leadTimeRanges = pricing?.lead_time_ranges ?? [];
  const notSuppliable = pricing?.can_supply === false;
  const unanswered = inquirySupplier.status === "assigned" && !pricing;

  const cardClassName = cn(
    "block rounded-xl border transition-colors",
    selectable && (selectDisabled ? "cursor-not-allowed" : "cursor-pointer"),
    selected
      ? "border-main-500 bg-main-50 ring-1 ring-main-500"
      : "border-gray-200 bg-white"
  );

  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-8 px-4 py-3.5">
        <div className="flex items-start gap-8">
          <div className="flex items-start gap-3">
            {selectable && (
              <input
                type="radio"
                checked={selected}
                disabled={selectDisabled}
                onChange={(e) => onSelect?.(e.target.checked)}
                className="mt-1 h-4 w-4 border-gray-300 text-main-600 focus:ring-main-500"
                aria-label={`انتخاب ${supplier?.name ?? ""}`}
              />
            )}
            <div className="flex flex-col items-start gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  {supplier?.name ??
                    `تامین‌کننده #${inquirySupplier.supplier_id}`}
                </p>
                {inquirySupplier.is_primary && (
                  <Badge tone="blue">تأمین‌کننده اصلی</Badge>
                )}
                <SupplierStatusBadge supplier={inquirySupplier} />
                {rating && (
                  <span className="text-xs text-gray-600">{rating}</span>
                )}
                {productId != null && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setHistoryOpen(true);
                    }}
                  >
                    تاریخچه قیمت
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500">
                کارشناس تامین: {assignedAdminName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-6">
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-[11px] text-gray-500">قیمت ادعایی</span>
              <span className="text-sm font-semibold text-gray-900">
                {offeredPrice}
              </span>
            </div>
            {pricing?.previous_price != null && (
              <div className="flex flex-col items-start gap-0.5">
                <span className="text-[11px] text-gray-500">قیمت قبلی</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatPrice(pricing.previous_price)} ریال
                </span>
              </div>
            )}
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-[11px] text-gray-500">اعتبار قیمت</span>
              <span className="text-sm font-semibold text-gray-900">
                {priceTtl}
              </span>
            </div>
          </div>
        </div>

        {!notSuppliable && leadTimeRanges.length > 0 && (
          <div className="flex flex-col items-end gap-2">
            
            <div className="flex flex-wrap items-start justify-end gap-2">
              {leadTimeRanges.map((r, i) => (
                <div
                  key={r.id ?? i}
                  className="rounded-lg bg-white shadow-sm px-3 py-2"
                >
                  <span className="inline-block rounded-md border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                    تا {r.max_quantity} عدد
                  </span>
                  <div className="mt-2 flex items-start gap-4">
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="text-[11px] text-gray-500">عادی</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {r.normal_days} روز
                      </span>
                    </div>
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="text-[11px] text-gray-500">VIP</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {r.vip_days} روز
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {!unanswered &&
        (notSuppliable || leadTimeRanges.length === 0 || pricing?.notes) && (
        <div className="border-t border-gray-100 px-4 py-3">
          {notSuppliable ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              این تامین‌کننده امکان تامین کالا را ندارد.
              {pricing?.not_suppliable_reason
                ? ` دلیل: ${pricing.not_suppliable_reason}`
                : ""}
            </p>
          ) : leadTimeRanges.length === 0 ? (
            <p className="text-xs text-gray-400">
              زمان آماده‌سازی ثبت نشده است.
            </p>
          ) : null}
          {pricing?.notes && (
            <p className="mt-2 text-xs text-gray-600">
              توضیحات کارشناس: {pricing.notes}
            </p>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      {selectable ? (
        <label className={cardClassName}>{body}</label>
      ) : (
        <div className={cardClassName}>{body}</div>
      )}
      {productId != null && (
        <QuoteHistoryModal
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          supplierId={inquirySupplier.supplier_id}
          productId={productId}
          supplierName={supplier?.name}
          productName={productName}
        />
      )}
    </>
  );
}
