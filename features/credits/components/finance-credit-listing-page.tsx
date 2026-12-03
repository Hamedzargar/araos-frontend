// features/credits/components/finance-credit-listing-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Filter, Loader2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { InfoTile } from "@/components/ui/info-tile";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import type { PaginationMeta } from "@/features/data-table/types";
import { formatPrice } from "@/lib/utils";
import { useFinanceCredits } from "../hooks/use-credits";
import type { Credit, CreditMetrics, CreditStatus } from "../types";
import { CreditStatusBadge } from "./credit-status-badge";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "فروش و مشتریان" },
  { label: "اعتبارهای سفارش" },
];

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "signed_document_uploaded", label: "در انتظار تایید مالی" },
  { value: "approved", label: "تایید شده" },
  { value: "rejected", label: "رد شده" },
  { value: "cancelled", label: "لغو شده" },
];

function exportCreditsCsv(credits: Credit[]) {
  const header = [
    "customer",
    "invoice_type",
    "invoice_number",
    "requested_amount",
    "created_at",
    "status",
  ];
  const rows = credits.map((credit) => [
    credit.customer?.legal_name ?? "",
    credit.invoice?.type_label ??
      (credit.invoice?.is_invoice ? "فاکتور" : "پیش‌فاکتور"),
    credit.invoice?.number ??
      credit.invoice?.pre_invoice_code ??
      credit.invoice?.id ??
      "",
    credit.requested_amount,
    credit.created_at,
    credit.status_label,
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
  link.download = "finance-credits.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function FinanceCreditListingPage() {
  const router = useRouter();
  const [status, setStatus] = useState<CreditStatus | undefined>();
  const [showFilter, setShowFilter] = useState(false);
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

  const { data, isLoading } = useFinanceCredits({
    status,
    search: searchQuery,
    page,
    per_page: perPage,
  });

  const credits = data?.data ?? [];
  const meta = data?.meta as
    | (PaginationMeta & { metrics?: CreditMetrics })
    | undefined;
  const metrics = meta?.metrics;
  const lastPage = meta?.last_page ?? 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            اعتبارهای سفارش
          </h1>
          <p className="text-right text-xs text-gray-500">
            مدیریت و تایید اعتبار سفارش‌های مرتبط با مشتریان
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoTile
          label="کل اعتبار تخصیص داده شده"
          value={`${formatPrice(metrics?.total_approved_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.approved ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="میزان اعتبارهای مصرف شده"
          value={`${formatPrice(metrics?.approved_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.approved ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="میزان اعتبارهای مصرف نشده"
          value={`${formatPrice(metrics?.awaiting_finance_amount ?? 0)} ریال`}
          hint={`${formatPrice(metrics?.awaiting_finance ?? 0)} مورد`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <div className="flex flex-col gap-4 border-b border-gray-200 bg-[#f1f3f5] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              درخواست‌های اعتبار
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => exportCreditsCsv(credits)}
                disabled={credits.length === 0}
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
              options={STATUS_FILTERS}
              value={status ?? "all"}
              onChange={(value) => {
                setStatus(
                  value === "all" ? undefined : (value as CreditStatus)
                );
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
        ) : credits.length === 0 ? (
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
                    نوع فاکتور
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    شماره فاکتور
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مبلغ اعتبار درخواستی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تاریخ ثبت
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
                {credits.map((credit) => (
                  <tr
                    key={credit.id}
                    className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-4 text-gray-800">
                      {credit.customer?.legal_name ?? "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {credit.invoice?.type_label ??
                        (credit.invoice?.is_invoice
                          ? "فاکتور"
                          : "پیش‌فاکتور")}
                    </td>
                    <td
                      className="p-4 font-mono text-gray-600"
                      dir="ltr"
                    >
                      {credit.invoice?.number ??
                        credit.invoice?.pre_invoice_code ??
                        credit.invoice?.id ??
                        "—"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {formatPrice(credit.requested_amount)} ریال
                    </td>
                    <td className="p-4 text-gray-600">{credit.created_at}</td>
                    <td className="p-4">
                      <CreditStatusBadge
                        status={credit.status}
                        label={credit.status_label}
                        className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                      />
                    </td>
                    <td className="p-4 text-center">
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-6 py-1.5 text-[11px]"
                        disabled={
                          credit.status === "requested" ||
                          credit.status === "customer_confirmed"
                        }
                        title={
                          credit.status === "requested"
                            ? "در انتظار تایید مشتری"
                            : credit.status === "customer_confirmed"
                              ? "در انتظار بارگذاری مدرک امضاشده"
                              : undefined
                        }
                        onClick={() =>
                          router.push(`/dashboard/finance/credits/${credit.id}`)
                        }
                      >
                        بررسی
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
    </div>
  );
}
