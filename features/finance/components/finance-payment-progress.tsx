"use client";

// features/finance/components/finance-payment-progress.tsx
import { Alert } from "@/components/ui/alert";
import { cn, formatPrice } from "@/lib/utils";
import { conversionProgressColor } from "@/lib/conversion-progress";

interface FinancePaymentProgressProps {
  paidPercent: number;
  thresholdPercent: number;
  remainingAmount: number;
  /** `total - coupon_discount_amount`; the threshold is calculated on this. */
  conversionBaseAmount: number;
  /** Paid non-coupon/non-credit payments + consumed credits. */
  conversionPaidAmount: number;
  /** Whether the invoice is still a pre-invoice (drives the alert copy). */
  isPreInvoice: boolean;
}

function money(value: number) {
  return `${formatPrice(value)} ریال`;
}

/** Paid-vs-threshold progress with the conversion marker and a callout. */
export function FinancePaymentProgress({
  paidPercent,
  thresholdPercent,
  remainingAmount,
  conversionBaseAmount,
  conversionPaidAmount,
  isPreInvoice,
}: FinancePaymentProgressProps) {
  const paid = Math.max(0, Math.min(100, paidPercent));
  const threshold = Math.max(0, Math.min(100, thresholdPercent));
  const reached = paid >= threshold;
  const neededPercent = Math.max(0, threshold - paid);
  const neededPercentLabel = Number(neededPercent.toFixed(1));
  const thresholdAmount = (conversionBaseAmount * threshold) / 100;
  const neededAmount = Math.max(
    0,
    Math.round(thresholdAmount - conversionPaidAmount)
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-gray-900">
          وضعیت پرداخت سفارش
        </span>
        <span className="text-xs font-bold text-gray-800">
          {Math.round(paid)}٪ از مبلغ کل پرداخت شده
        </span>
      </div>

      <p className="text-xs text-gray-500">
        مانده قابل پرداخت: {money(remainingAmount)}
      </p>

      <div className="relative mt-4 flex h-10 items-end">
        <div className="absolute right-0 top-0 -translate-y-4 text-[10px] text-gray-500">
          پیش‌فاکتور
        </div>
        <div className="absolute left-0 top-0 -translate-y-4 text-[10px] text-gray-500">
          فاکتور
        </div>
        <div
          className="absolute top-0 -translate-y-4 text-[10px] text-gray-500"
          style={{ right: `${threshold}%` }}
        >
          مرز تبدیل به فاکتور
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-gray-300">
          <div
            className={cn("h-full", conversionProgressColor(paid, threshold))}
            style={{ width: `${paid}%` }}
          />
        </div>

        <div
          className="absolute bottom-0 h-5 w-0.5 -translate-y-1 bg-green-600"
          style={{ right: `${threshold}%` }}
        />
      </div>

      {isPreInvoice && !reached && (
        <Alert tone="danger" className="mt-4">
          این سفارش در وضعیت پیش‌فاکتور قرار دارد.
          <br />
          افزایش پرداخت به میزان {neededPercentLabel} درصد دیگر معادل{" "}
          {money(neededAmount)} برای تبدیل پیش‌فاکتور به فاکتور مورد نیاز است.
        </Alert>
      )}
    </div>
  );
}
