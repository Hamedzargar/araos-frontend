// features/supply-order-finance/components/supply-payment-requests-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Filter, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { Tabs } from "@/components/ui/tabs";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import type { PaginationMeta } from "@/features/data-table/types";
import { formatPrice } from "@/lib/utils";
import { useSupplyPaymentRequests } from "../hooks/use-supply-order-finance";
import {
  supplyPaymentOrderStatusTone,
  type SupplyPaymentRequest,
  type SupplyPaymentRequestMetrics,
  type SupplyPaymentRequestStatus,
} from "../types";
import { SupplyPaymentRequestStatusBadge } from "./supply-payment-request-status-badge";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "تامین و تامین‌کنندگان" },
  { label: "درخواست‌های پرداخت" },
];

const TABS = [
  { key: "requests", label: "درخواست‌های پرداخت" },
  { key: "ledger", label: "گردش حساب" },
];

function exportRequestsCsv(requests: SupplyPaymentRequest[]) {
  const header = [
    "id",
    "supplier",
    "invoice",
    "document_amount",
    "requested_amount",
    "paid_amount",
    "remaining_amount",
    "status",
  ];
  const rows = requests.map((request) => [
    request.id,
    request.supplier?.name ?? "",
    request.supply_order?.invoice_number ?? "",
    request.document_amount ?? request.system_amount ?? "",
    request.requested_amount ?? request.system_amount ?? "",
    request.paid_amount ?? 0,
    request.remaining_amount ?? "",
    request.status_label,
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
  link.download = "supply-payment-requests.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SupplyPaymentRequestsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<SupplyPaymentRequestStatus | undefined>();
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

  const { data, isLoading } = useSupplyPaymentRequests({
    status,
    search: searchQuery,
    page,
    per_page: perPage,
  });

  const requests = data?.data ?? [];
  const meta = data?.meta as
    | (PaginationMeta & { metrics?: SupplyPaymentRequestMetrics })
    | undefined;
  const metrics = meta?.metrics;
  const lastPage = meta?.last_page ?? 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            فاکتورها و درخواست‌های مالی تامین
          </h1>
          <p className="text-right text-xs text-gray-500">
            تمام درخواست‌های پرداخت ارسالی از واحد تامین شامل: فاکتور خرید، مبلغ
            درخواستی، روش پرداخت، سابقه پرداخت، مانده، نوع فاکتور و مغایرت.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <InfoTile
          label="درخواست منتظر بررسی"
          value={metrics?.pending ?? 0}
          hint={`${formatPrice(metrics?.pending_amount ?? 0)} ریال`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="مغایرت فاکتور"
          value={metrics?.mismatch ?? 0}
          hint={`${formatPrice(metrics?.mismatch_amount ?? 0)} ریال`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="دستور پرداخت صادرشده"
          value={metrics?.payment_orders_count ?? 0}
          hint={`${formatPrice(metrics?.payment_orders_amount ?? 0)} ریال`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
        <InfoTile
          label="درخواست رد شده"
          value={metrics?.rejected ?? 0}
          hint={`${formatPrice(metrics?.rejected_amount ?? 0)} ریال`}
          className="rounded-xl border border-gray-200 bg-white p-4"
        />
      </div>

      <Tabs
        items={TABS}
        value="requests"
        onChange={(key) => {
          if (key === "ledger") {
            router.push("/dashboard/finance/supply-order-payment-orders");
          }
        }}
        variant="content"
      />

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <div className="flex flex-col gap-4 border-b border-gray-200 bg-[#f1f3f5] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              درخواست‌های پرداخت
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => exportRequestsCsv(requests)}
                disabled={requests.length === 0}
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
            {[
              { value: "all", label: "همه" },
              { value: "pending", label: "در انتظار تایید" },
              { value: "approved", label: "تایید شده" },
              { value: "rejected", label: "رد شده" },
              { value: "not_required", label: "تایید خودکار" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setStatus(
                    option.value === "all"
                      ? undefined
                      : (option.value as SupplyPaymentRequestStatus)
                  );
                  resetToFirstPage();
                }}
                className={`rounded-full px-4 py-1.5 text-[11px] font-medium transition-colors ${
                  (status ?? "all") === option.value
                    ? "bg-[#1f2937] text-white shadow-sm"
                    : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {showFilter && (
            <DataTableSearch
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="جستجوی تامین‌کننده، فاکتور یا شناسه..."
            />
          )}
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : requests.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            موردی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    شناسه
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تامین‌کننده
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    فاکتور
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مبلغ فاکتور
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مبلغ درخواستی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    پرداخت قبلی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مانده فعلی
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
                {requests.map((request) => {
                  const documentAmount =
                    request.document_amount ?? request.system_amount ?? 0;
                  const paid = request.paid_amount ?? 0;
                  const remaining =
                    request.remaining_amount ?? Math.max(0, documentAmount - paid);
                  const mismatch =
                    request.has_mismatch ??
                    (request.document_amount != null &&
                      request.system_amount != null &&
                      request.document_amount !== request.system_amount);
                  return (
                    <tr
                      key={request.id}
                      className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                    >
                      <td className="p-4 text-gray-600">{request.id}</td>
                      <td className="p-4 text-gray-800">
                        <div className="font-bold">
                          {request.supplier?.name ?? "—"}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {request.supply_order?.product?.name ?? "—"}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-mono text-gray-800" dir="ltr">
                          {request.supply_order?.invoice_number ??
                            request.supply_order?.reference_invoice_number ??
                            "—"}
                        </div>
                        {mismatch && (
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            <Badge
                              tone="red"
                              className="border border-red-200 bg-red-50 px-3 py-0.5 text-[10px]"
                            >
                              مغایرت
                            </Badge>
                            {request.mismatch_type_label && (
                              <Badge
                                tone="gray"
                                className="border border-gray-300 bg-white px-3 py-0.5 text-[10px]"
                              >
                                {request.mismatch_type_label}
                              </Badge>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(documentAmount)} ریال
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(
                          request.requested_amount ?? request.system_amount ?? 0
                        )}{" "}
                        ریال
                      </td>
                      <td className="p-4 text-center text-gray-400">
                        {paid > 0 ? `${formatPrice(paid)} ریال` : "-"}
                      </td>
                      <td className="p-4 font-medium text-gray-900">
                        {formatPrice(remaining)} ریال
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col items-start gap-1">
                          <SupplyPaymentRequestStatusBadge
                            status={request.status}
                            label={request.status_label}
                            className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                          />
                          {request.latest_payment_order_status && (
                            <Badge
                              tone={supplyPaymentOrderStatusTone(
                                request.latest_payment_order_status
                              )}
                              className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                            >
                              {request.latest_payment_order_status_label ??
                                request.latest_payment_order_status}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          className="px-6 py-1.5 text-[11px]"
                          onClick={() =>
                            router.push(
                              `/dashboard/finance/supply-order-payment-requests/${request.id}`
                            )
                          }
                        >
                          بررسی
                        </Button>
                      </td>
                    </tr>
                  );
                })}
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
