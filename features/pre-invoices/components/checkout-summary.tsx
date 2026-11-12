"use client";

// features/pre-invoices/components/checkout-summary.tsx
import { Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { formatPrice } from "@/lib/utils";
import type { CartItem, PreviewItemResult, PreviewTotals } from "../types";

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} تومان` : "—";
}

interface CheckoutSummaryProps {
  items: CartItem[];
  results: PreviewItemResult[];
  totals: PreviewTotals | undefined;
  onQuantityChange: (lineId: string, quantity: number) => void;
}

/** Presentational cart + payment summary shared by the checkout steps. */
export function CheckoutSummary({
  items,
  results,
  totals,
  onQuantityChange,
}: CheckoutSummaryProps) {
  return (
    <div className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 lg:order-2 lg:sticky lg:top-5">
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <h2 className="text-lg font-bold text-gray-900">
          سبد خرید و جزییات پرداخت
        </h2>
        <span className="text-xs text-gray-500">{items.length} محصول</span>
      </div>

      {items.map((item, index) => {
        const result = results[index];
        const lineTotal = result ? result.unit_price * item.quantity : null;
        return (
          <div
            key={item.lineId}
            className="flex gap-3 border-b border-dashed border-gray-200 pb-4"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
              {item.bundleImage ? (
                <div className="relative h-full w-full">
                  <MediaImage
                    src={item.bundleImage}
                    alt={item.bundleName}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <ImageIcon className="h-5 w-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1 text-right">
              <h3 className="mb-1 text-base font-bold text-gray-900">
                {item.bundleName}
              </h3>
              {item.bundleDescription && (
                <p className="mb-2 text-xs leading-relaxed text-gray-500">
                  {item.bundleDescription}
                </p>
              )}
              <div className="flex flex-col gap-1 text-xs text-gray-600">
                <span>قیمت پایه هر عدد: {money(result?.unit_price)}</span>
              </div>

              <div className="mt-3 flex flex-col gap-2 rounded-lg bg-gray-50 p-2">
                <label className="text-right text-xs text-gray-500">
                  تعداد سفارش
                </label>
                <Input
                  type="number"
                  dir="ltr"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    onQuantityChange(item.lineId, Number(e.target.value) || 1)
                  }
                  className="p-1.5 text-center"
                />
                <div className="mt-1 flex justify-between text-xs">
                  <span className="text-gray-500">قیمت مجموع:</span>
                  <span className="font-bold text-gray-900">
                    {money(lineTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="flex flex-col gap-3 border-b border-dashed border-gray-200 pb-4 text-sm">
        <SummaryRow
          label={`مجموع قیمت محصولات (${items.length} محصول)`}
          value={money(totals?.items_subtotal)}
        />
        <SummaryRow
          label="هزینه خدمات"
          value={money(totals?.extra_fees_amount)}
        />
        <SummaryRow
          label="هزینه روش فروش"
          value={money(totals?.sale_method_amount)}
        />
        <SummaryRow
          label="هزینه تحویل ویژه"
          value={money(totals?.vip_amount)}
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-dashed border-gray-200 pb-4 text-sm">
        <SummaryRow label="مالیات و عوارض" value={money(totals?.tax_amount)} />
        <SummaryRow label="جمع کل:" value={money(totals?.total)} bold />
      </div>

      <div className="flex flex-col gap-3 border-b border-dashed border-gray-200 pb-4 text-sm">
        <SummaryRow
          label="پرداخت با کد تخفیف"
          value={money(totals?.discount_amount)}
        />
        <SummaryRow
          label="مانده پس از کد تخفیف:"
          value={money(totals?.remaining_after_coupons ?? totals?.total)}
        />
        <SummaryRow
          label="پرداخت کیف پول مشتری"
          value={money(totals?.wallet_amount)}
        />
        <SummaryRow
          label="مانده قابل پرداخت:"
          value={money(
            totals?.remaining_after_wallet ??
              totals?.remaining_after_coupons ??
              totals?.total
          )}
          bold
        />
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? "font-bold text-gray-900" : "text-gray-600"}>
        {label}
      </span>
      <span className={bold ? "font-bold text-gray-900" : "text-gray-900"}>
        {value}
      </span>
    </div>
  );
}
