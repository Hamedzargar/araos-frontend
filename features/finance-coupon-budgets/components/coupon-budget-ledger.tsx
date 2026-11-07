// features/finance-coupon-budgets/components/coupon-budget-ledger.tsx
"use client";

import { useState } from "react";
import { Download, Filter, Loader2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { PaginatedResponse } from "@/features/data-table";
import {
  COUPON_QUARTERS,
  formatRial,
  type CouponLedgerRow,
  type CouponQuarter,
} from "../types";

interface CouponBudgetLedgerProps {
  year: number;
  quarter: CouponQuarter;
  onYearChange: (year: number) => void;
  onQuarterChange: (quarter: CouponQuarter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  data?: PaginatedResponse<CouponLedgerRow>;
  isLoading: boolean;
  currentYear: number;
}

function exportLedgerCsv(rows: CouponLedgerRow[]) {
  const header = [
    "date",
    "order",
    "customer",
    "order_amount",
    "discount_amount",
    "status",
  ];
  const body = rows.map((row) => [
    row.date,
    row.order?.items?.[0]?.bundle?.name ?? row.order?.number ?? "",
    row.customer?.legal_name ?? "",
    row.order_amount,
    row.discount_amount,
    row.status_label,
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
  link.download = "coupon-budget-ledger.csv";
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

export function CouponBudgetLedger({
  year,
  quarter,
  onYearChange,
  onQuarterChange,
  search,
  onSearchChange,
  page,
  onPageChange,
  data,
  isLoading,
  currentYear,
}: CouponBudgetLedgerProps) {
  const [showFilter, setShowFilter] = useState(false);
  const rows = data?.data ?? [];
  const meta = data?.meta;
  const yearOptions = Array.from({ length: 6 }, (_, index) => {
    const value = currentYear - index;
    return { value, label: String(value) };
  });

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <div className="flex flex-col items-center justify-between gap-4 border-b border-gray-200 bg-[#f8f9fa] p-4 sm:flex-row">
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => exportLedgerCsv(rows)}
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

        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <div className="w-32">
            <Select
              instanceId="ledger-year"
              options={yearOptions}
              value={
                yearOptions.find((option) => option.value === year) ?? null
              }
              onChange={(option) =>
                onYearChange(option ? Number(option.value) : currentYear)
              }
            />
          </div>
          <div className="w-32">
            <Select
              instanceId="ledger-quarter"
              options={[...COUPON_QUARTERS]}
              value={
                COUPON_QUARTERS.find(
                  (option) => option.value === quarter
                ) ?? null
              }
              onChange={(option) =>
                onQuarterChange(
                  (option ? Number(option.value) : 1) as CouponQuarter
                )
              }
            />
          </div>
        </div>

        <h3 className="order-first w-full text-right text-sm font-bold text-gray-900 sm:order-none sm:w-auto">
          لگ بودجه تخفیف
        </h3>
      </div>

      {showFilter && (
        <div className="border-b border-gray-200 bg-white p-3">
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="جستجوی کد تخفیف، شماره سفارش یا مشتری..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      )}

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
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  سفارش
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مشتری
                </th>
                <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                  مبلغ سفارش
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  مبلغ تخفیف
                </th>
                <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                  وضعیت
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center text-gray-600">{row.date}</td>
                  <td className="p-4 text-gray-800">
                    {row.order?.items?.[0]?.bundle?.name ??
                      row.order?.number ??
                      "—"}
                  </td>
                  <td className="p-4 text-gray-800">
                    {row.customer?.legal_name ?? "—"}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatRial(row.order_amount)}
                  </td>
                  <td className="p-4 text-center font-medium text-gray-800">
                    {formatRial(row.discount_amount)}
                  </td>
                  <td className="p-4 text-center">
                    <Badge
                      tone="gray"
                      className="border border-gray-200 bg-gray-50 px-4 py-1.5 text-[10px]"
                    >
                      {row.status_label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-[#f8f9fa] p-3">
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
          <span className="text-xs text-gray-500">
            نمایش {meta.from ?? 0} از {meta.total} مورد
          </span>
        </div>
      )}
    </div>
  );
}
