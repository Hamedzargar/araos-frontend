// features/finance-coupon-budgets/components/coupon-budget-customers.tsx
"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginatedResponse } from "@/features/data-table";
import {
  formatRial,
  type CouponCustomerSummary,
} from "../types";

interface CouponBudgetCustomersProps {
  data?: PaginatedResponse<CouponCustomerSummary>;
  isLoading: boolean;
  page: number;
  onPageChange: (page: number) => void;
  onDetails: (customer: CouponCustomerSummary) => void;
}

export function CouponBudgetCustomers({
  data,
  isLoading,
  page,
  onPageChange,
  onDetails,
}: CouponBudgetCustomersProps) {
  const rows = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <div className="flex items-center justify-end border-b border-gray-200 bg-[#f8f9fa] p-4">
        <h3 className="text-sm font-bold text-gray-900">
          مصرف تخفیف به تفکیک شرکت مشتری
        </h3>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="py-12 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مشتری
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  تعداد سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  جمع مبلغ سفارش‌ها
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  مبلغ تخفیف دریافت شده
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  فصل مصرف
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  جزییات
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.customer_id}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center font-medium text-gray-800">
                    {row.customer}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {row.order_count}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatRial(row.total_order_amount)}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {formatRial(row.discount_received)}
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {row.seasons.length > 0 ? row.seasons.join("، ") : "—"}
                  </td>
                  <td className="p-4 text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      className="px-4 py-1.5 text-[10px]"
                      onClick={() => onDetails(row)}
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

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-[#f8f9fa] p-3">
          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={() => onPageChange(Math.min(meta.last_page, page + 1))}
              disabled={page >= meta.last_page}
            >
              بعدی
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
            >
              قبلی
            </Button>
          </div>
          <span className="text-xs text-gray-500">
            صفحه {page} از {meta.last_page}
          </span>
        </div>
      )}
    </div>
  );
}
