// features/credits/components/finance-due-payments-page.tsx
"use client";

import { useState } from "react";
import { Download, Filter, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { InfoTile } from "@/components/ui/info-tile";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import type { PaginationMeta } from "@/features/data-table/types";
import { formatPrice } from "@/lib/utils";
import { useDuePayments } from "../hooks/use-credits";
import {
  PAYMENT_SOURCE_LABELS,
  type FinanceDuePayment,
  type FinancePaymentMetrics,
  type FinancePaymentStatus,
} from "../types";
import { FinanceDuePaymentSidebar } from "./finance-due-payment-sidebar";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "فروش و مشتریان" },
  { label: "بدهی‌های مشتریان" },
];

const FILTERS = [
  { value: "all", label: "همه" },
  { value: "invoice_remaining", label: "بدهی سفارش" },
  { value: "credit", label: "بدهی اعتباری" },
  { value: "archive", label: "آرشیو" },
  { value: "cancelled", label: "لغو شده" },
];

const STATUS_TONE: Record<
  FinancePaymentStatus,
  "amber" | "green" | "red" | "gray"
> = {
  pending: "amber",
  paid: "green",
  overdue: "red",
  bounced: "red",
  cancelled: "gray",
};

function exportPaymentsCsv(payments: FinanceDuePayment[]) {
  const header = [
    "customer",
    "source",
    "amount",
    "paid_amount",
    "remaining_amount",
    "last_payment_date",
    "due_date",
    "status",
  ];
  const rows = payments.map((payment) => [
    payment.customer?.legal_name ?? "",
    PAYMENT_SOURCE_LABELS[payment.source],
    payment.amount,
    payment.paid_amount ?? 0,
    payment.remaining_amount ?? payment.amount,
    payment.last_payment_date ?? "",
    payment.due_date,
    payment.status_label,
  ]);
  const csv = [header, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finance-due-payments.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function FinanceDuePaymentsPage() {
  const [filter, setFilter] = useState("all");
  const [showFilter, setShowFilter] = useState(false);
  const [selected, setSelected] = useState<FinanceDuePayment | null>(null);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultPageSize: 10 });

  const { data, isLoading } = useDuePayments({
    source:
      filter === "invoice_remaining" || filter === "credit"
        ? filter
        : undefined,
    status:
      filter === "archive"
        ? "paid"
        : filter === "cancelled"
          ? "cancelled"
          : undefined,
    search: searchQuery,
    page,
    per_page: perPage,
  });

  const payments = data?.data ?? [];
  const meta = data?.meta as
    | (PaginationMeta & { metrics?: FinancePaymentMetrics })
    | undefined;
  const metrics = meta?.metrics;
  const lastPage = meta?.last_page ?? 1;
  const openDebt =
    (metrics?.pending_amount ?? 0) + (metrics?.overdue_amount ?? 0);
  const openDebtCount = (metrics?.pending ?? 0) + (metrics?.overdue ?? 0);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            بدهی‌های مشتریان
          </h1>
          <p className="text-right text-xs text-gray-500">
            نمای یکپارچه بدهی‌های ناشی از اعتبار مصوب مشتری و مانده تسویه
            سفارش‌های نقدی/فاکتورها، همراه با تاریخچه پرداخت و سررسید
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoTile
          label="کل بدهی باز مشتریان"
          value={`${formatPrice(openDebt)} ریال`}
          hint={`${formatPrice(openDebtCount)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="بدهی اعتباری"
          value={`${formatPrice(metrics?.credit_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.credit_count ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="مانده سفارش / فاکتور"
          value={`${formatPrice(metrics?.invoice_remaining_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.invoice_remaining_count ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="سررسید گذشته"
          value={`${formatPrice(metrics?.overdue_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.overdue ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <div className="flex flex-col gap-4 border-b border-gray-200 bg-[#f1f3f5] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">لیست بدهی‌ها</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => exportPaymentsCsv(payments)}
                disabled={payments.length === 0}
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

          <div className="flex flex-wrap justify-end gap-2">
            <FilterPills
              options={FILTERS}
              value={filter}
              onChange={(value) => {
                setFilter(value);
                resetToFirstPage();
              }}
            />
          </div>

          {showFilter && (
            <DataTableSearch
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="جستجوی مشتری، فاکتور یا کد اعتبار..."
            />
          )}
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : payments.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            موردی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مشتری
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    نوع بدهی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    کل مبلغ
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    پرداخت شده
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    بدهی قابل پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    آخرین پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تاریخ سررسید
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
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-gray-800">
                      {payment.customer?.legal_name ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {PAYMENT_SOURCE_LABELS[payment.source]}
                    </td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(payment.amount)} ریال
                    </td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(payment.paid_amount ?? 0)} ریال
                    </td>
                    <td className="p-4 font-medium text-gray-900">
                      {formatPrice(
                        payment.remaining_amount ?? payment.amount
                      )}{" "}
                      ریال
                    </td>
                    <td className="p-4 text-gray-600">
                      {payment.last_payment_date ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">{payment.due_date}</td>
                    <td className="p-4">
                      <Badge
                        tone={STATUS_TONE[payment.status] ?? "gray"}
                        className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                      >
                        {payment.status_label}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-4 py-1.5 text-[11px]"
                        onClick={() => setSelected(payment)}
                      >
                        جزییات
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-[#f1f3f5] p-3">
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={page <= 1}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex - 1,
                  })
                }
              >
                ‹
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={page >= lastPage}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex + 1,
                  })
                }
              >
                ›
              </Button>
            </div>
            <span className="text-xs text-gray-600">
              نمایش {meta?.from ?? 0} از {meta?.total ?? 0} مورد
            </span>
          </div>
        )}
      </div>

      {selected && (
        <FinanceDuePaymentSidebar
          payment={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
