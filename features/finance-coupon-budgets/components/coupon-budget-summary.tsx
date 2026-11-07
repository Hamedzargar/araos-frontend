// features/finance-coupon-budgets/components/coupon-budget-summary.tsx
"use client";

import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  COUPON_QUARTERS,
  formatPercent,
  formatRial,
  type CouponQuarter,
  type CouponQuarterlySummary,
  type CouponYearlySummary,
} from "../types";

interface CouponBudgetSummaryProps {
  year?: number;
  quarter?: CouponQuarter;
  onYearChange: (year: number | undefined) => void;
  onQuarterChange: (quarter: CouponQuarter | undefined) => void;
  yearly: CouponYearlySummary[];
  yearlyLoading: boolean;
  quarterly?: { year: number; quarters: CouponQuarterlySummary[] };
  quarterlyLoading: boolean;
  onYearDetails: (year: number) => void;
  onQuarterDetails: (quarter: CouponQuarter) => void;
  currentYear: number;
}

export function CouponBudgetSummary({
  year,
  quarter,
  onYearChange,
  onQuarterChange,
  yearly,
  yearlyLoading,
  quarterly,
  quarterlyLoading,
  onYearDetails,
  onQuarterDetails,
  currentYear,
}: CouponBudgetSummaryProps) {
  const yearOptions = [
    { value: 0, label: "همه سال‌ها" },
    ...Array.from({ length: 6 }, (_, index) => {
      const value = currentYear - index;
      return { value, label: String(value) };
    }),
  ];
  const quarterOptions = [
    { value: 0, label: "همه فصل‌ها" },
    ...COUPON_QUARTERS,
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <div className="flex flex-col items-center justify-between gap-4 border-b border-gray-200 bg-[#f8f9fa] p-4 sm:flex-row">
        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <div className="w-40">
            <Select
              instanceId="summary-quarter"
              options={quarterOptions}
              value={
                quarterOptions.find(
                  (option) => option.value === (quarter ?? 0)
                ) ?? null
              }
              onChange={(option) => {
                const value = option ? Number(option.value) : 0;
                onQuarterChange(
                  value === 0 ? undefined : (value as CouponQuarter)
                );
              }}
            />
          </div>
          <div className="w-40">
            <Select
              instanceId="summary-year"
              options={yearOptions}
              value={
                yearOptions.find((option) => option.value === (year ?? 0)) ??
                null
              }
              onChange={(option) => {
                const value = option ? Number(option.value) : 0;
                onYearChange(value === 0 ? undefined : value);
              }}
            />
          </div>
        </div>
        <h3 className="w-full text-right text-sm font-bold text-gray-900 sm:w-auto">
          خلاصه بودجه تخفیف به تفکیک سال و ماه
        </h3>
      </div>

      {yearlyLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-main-500" />
        </div>
      ) : yearly.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  سال
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مبلغ کل سفارش‌ها
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تخفیف کل
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  مصرف شده نهایی
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  بازگشت داده شده
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  درصد تخفیف
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  وضعیت
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  جزییات
                </th>
              </tr>
            </thead>
            <tbody>
              {yearly.map((row) => (
                <tr
                  key={row.year}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center font-medium text-gray-800">
                    {row.year}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatRial(row.total_order_amount)}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatRial(row.total_discount_amount)}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {formatRial(row.consumed_amount)}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {formatRial(row.returned_amount)}
                  </td>
                  <td className="p-4 text-center font-mono text-gray-600">
                    {formatPercent(row.discount_percent)}
                  </td>
                  <td className="p-4 text-center">
                    <Badge
                      tone="gray"
                      className="border border-gray-300 bg-white px-6 py-1.5 text-[10px]"
                    >
                      {row.status_label}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      className="px-4 py-1.5 text-[10px]"
                      onClick={() => onYearDetails(row.year)}
                    >
                      مشاهده
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-end border-b border-gray-200 bg-[#f8f9fa] p-4">
        <h3 className="text-sm font-bold text-gray-900">
          جزییات فصل‌های سال {quarterly?.year ?? year ?? currentYear}
        </h3>
      </div>

      {quarterlyLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  فصل
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  بودجه تخصیص یافته
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  مصرف شده
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  رزرو شده
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  بازگشت داده شده
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  درصد مصرف
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  جزییات
                </th>
              </tr>
            </thead>
            <tbody>
              {(quarterly?.quarters ?? []).map((row) => {
                const allocated = row.allocated_amount != null;
                return (
                  <tr
                    key={row.quarter}
                    className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-center font-medium text-gray-800">
                      {row.quarter_label}
                    </td>
                    <td
                      className={
                        allocated
                          ? "p-4 text-gray-600"
                          : "p-4 text-center text-gray-600"
                      }
                    >
                      {allocated
                        ? formatRial(row.allocated_amount)
                        : "تخصیص داده نشده"}
                    </td>
                    <td className="p-4 text-center text-gray-600">
                      {allocated ? formatRial(row.consumed_amount) : "-"}
                    </td>
                    <td className="p-4 text-center text-gray-600">
                      {allocated ? formatRial(row.reserved_amount) : "-"}
                    </td>
                    <td className="p-4 text-center text-gray-600">
                      {allocated ? formatRial(row.returned_amount) : "-"}
                    </td>
                    <td className="p-4 text-center font-mono text-gray-600">
                      {allocated
                        ? formatPercent(row.consumption_percent)
                        : "-"}
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-4 py-1.5 text-[10px]"
                        onClick={() => onQuarterDetails(row.quarter)}
                      >
                        مشاهده
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
