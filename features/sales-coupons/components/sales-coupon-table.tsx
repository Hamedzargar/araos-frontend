// features/sales-coupons/components/sales-coupon-table.tsx
"use client";

import { useState } from "react";
import { Download, Filter, Loader2, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { FilterPills } from "@/components/ui/filter-pills";
import { Input } from "@/components/ui/input";
import type { PaginatedResponse } from "@/features/data-table";
import { formatRial } from "@/features/finance-coupon-budgets/types";
import {
  SALES_COUPON_STATUS_LABELS,
  SALES_COUPON_STATUS_TONES,
  type SalesCoupon,
  type SalesCouponStatus,
} from "../types";

interface SalesCouponTableProps {
  data?: PaginatedResponse<SalesCoupon>;
  isLoading: boolean;
  status?: SalesCouponStatus;
  onStatusChange: (status: SalesCouponStatus | undefined) => void;
  search: string;
  onSearchChange: (search: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  onReturn: (coupon: SalesCoupon) => void;
  onDetails: (coupon: SalesCoupon) => void;
  canManage?: boolean;
}

function exportCouponsCsv(rows: SalesCoupon[]) {
  const header = [
    "code",
    "customer",
    "amount",
    "order",
    "created_at",
    "status",
  ];
  const body = rows.map((row) => [
    row.code,
    row.customer?.legal_name ?? "",
    row.amount,
    row.invoice?.number ?? row.invoice?.id ?? "",
    row.created_at,
    row.status_label || SALES_COUPON_STATUS_LABELS[row.status],
  ]);
  const csv = [header, ...body]
    .map((line) =>
      line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sales-coupons.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function pageNumbers(current: number, last: number) {
  const pages: number[] = [];
  const start = Math.max(1, current - 2);
  const end = Math.min(last, start + 4);
  for (let page = start; page <= end; page += 1) pages.push(page);
  return pages;
}

export function SalesCouponTable({
  data,
  isLoading,
  status,
  onStatusChange,
  search,
  onSearchChange,
  page,
  onPageChange,
  onReturn,
  onDetails,
  canManage = true,
}: SalesCouponTableProps) {
  const [showFilter, setShowFilter] = useState(false);
  const rows = data?.data ?? [];
  const meta = data?.meta;

  const unusedCount = rows.filter((row) => row.status === "unused").length;
  const usedCount = rows.filter((row) => row.status === "used").length;
  const returnedCount = rows.filter((row) => row.status === "returned").length;
  const cancelledCount = rows.filter(
    (row) => row.status === "cancelled"
  ).length;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-[#f9fafb]">
      <div className="flex flex-col gap-4 border-b border-gray-200 bg-[#f1f3f5] p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            لاگ کدهای تخفیف
          </h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => exportCouponsCsv(rows)}
              disabled={rows.length === 0}
              aria-label="خروجی اکسل"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setShowFilter((value) => !value)}
              aria-label="فیلتر"
            >
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap justify-start gap-2">
          <FilterPills
            options={[
              { value: "all", label: "همه", count: meta?.total ?? rows.length },
              { value: "unused", label: "فعال", count: unusedCount },
              { value: "used", label: "مصرف شده", count: usedCount },
              { value: "returned", label: "بازگشتی", count: returnedCount },
              { value: "cancelled", label: "لغو شده", count: cancelledCount },
            ]}
            value={status ?? "all"}
            onChange={(value) =>
              onStatusChange(
                value === "all" ? undefined : (value as SalesCouponStatus)
              )
            }
          />
        </div>

        {showFilter && (
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="جستجوی کد تخفیف، مشتری یا سفارش..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        )}
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="bg-white py-12 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  کد
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مشتری
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مبلغ تخفیف
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  تاریخ ایجاد
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  وضعیت
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((coupon) => (
                <tr
                  key={coupon.id}
                  onClick={() => onDetails(coupon)}
                  className="cursor-pointer border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 font-mono text-gray-800" dir="ltr">
                    <div className="flex items-center justify-end gap-2">
                      <span>{coupon.code}</span>
                      <span onClick={(event) => event.stopPropagation()}>
                        <CopyButton
                          value={coupon.code}
                          label="کپی کد تخفیف"
                          successMessage="کد تخفیف کپی شد."
                        />
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">
                    {coupon.customer?.legal_name ?? "-"}
                  </td>
                  <td className="p-4 text-gray-800">
                    {formatRial(coupon.amount)}
                  </td>
                  <td
                    className="p-4 font-mono text-gray-600"
                    dir="ltr"
                  >
                    {coupon.invoice?.number ?? coupon.invoice?.id ?? "-"}
                  </td>
                  <td className="p-4 text-gray-600">{coupon.created_at}</td>
                  <td className="p-4">
                    <Badge
                      tone={SALES_COUPON_STATUS_TONES[coupon.status]}
                      className="w-max whitespace-nowrap"
                    >
                      {coupon.status_label ||
                        SALES_COUPON_STATUS_LABELS[coupon.status]}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    {canManage && coupon.status === "unused" ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onReturn(coupon);
                        }}
                        className="text-gray-600 transition-colors hover:text-red-600"
                        aria-label="بازگشت کد تخفیف"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-[#f1f3f5] p-3">
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label="صفحه قبل"
            >
              ‹
            </Button>
            {pageNumbers(page, meta.last_page).map((pageNumber) => (
              <Button
                key={pageNumber}
                variant={pageNumber === page ? "default" : "outline"}
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onPageChange(Math.min(meta.last_page, page + 1))}
              disabled={page >= meta.last_page}
              aria-label="صفحه بعد"
            >
              ›
            </Button>
          </div>
          <span className="text-xs font-medium text-gray-600">
            نمایش {meta.from ?? 0} از {meta.total} مورد
          </span>
        </div>
      )}
    </div>
  );
}
