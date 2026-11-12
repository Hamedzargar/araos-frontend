"use client";

// features/pre-invoices/components/pre-invoice-conversion-progress.tsx
import { cn } from "@/lib/utils";
import { conversionProgressColor } from "@/lib/conversion-progress";

interface PreInvoiceConversionProgressProps {
  paidPercent: number;
  thresholdPercent: number;
}

/** Paid-vs-threshold bar for the pre-invoice → invoice conversion. */
export function PreInvoiceConversionProgress({
  paidPercent,
  thresholdPercent,
}: PreInvoiceConversionProgressProps) {
  const paid = Math.max(0, Math.min(100, paidPercent));
  const threshold = Math.max(0, Math.min(100, thresholdPercent));

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">
          تبدیل پیش‌فاکتور به فاکتور
        </h2>
        <span className="text-xs font-bold text-gray-800">
          {Math.round(paid)}٪ از مبلغ کل پرداخت شده
        </span>
      </div>

      <div className="relative mt-2 flex h-12 items-end">
        <div className="absolute right-[30%] top-0 -translate-y-4 text-[10px] text-gray-500">
          پیش‌فاکتور
        </div>
        <div className="absolute left-[30%] top-0 -translate-y-4 text-[10px] text-gray-500">
          فاکتور
        </div>
        <div
          className="absolute top-0 -translate-y-4 text-[10px] text-gray-500"
          style={{ right: `${threshold}%` }}
        >
          مرز تبدیل به فاکتور
        </div>

        <div className="absolute bottom-0 right-0 translate-y-4 text-[10px] text-gray-500">
          درصد پرداخت
        </div>
        <div
          className="absolute bottom-0 translate-y-4 text-[10px] text-gray-500"
          style={{ right: `${threshold}%` }}
        >
          {Math.round(threshold)}٪
        </div>
        <div className="absolute bottom-0 left-0 translate-y-4 text-[10px] text-gray-500">
          ۱۰۰٪
        </div>

        <div className="relative h-1.5 w-full rounded-full bg-gray-300">
          <div
            className={cn(
              "absolute right-0 top-0 h-full rounded-full",
              conversionProgressColor(paid, threshold)
            )}
            style={{ width: `${paid}%` }}
          />
        </div>

        <div
          className="absolute bottom-0 h-4 w-0.5 -translate-y-[3px] bg-green-600"
          style={{ right: `${threshold}%` }}
        />
      </div>
    </div>
  );
}
