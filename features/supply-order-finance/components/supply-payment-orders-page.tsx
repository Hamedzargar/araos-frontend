// features/supply-order-finance/components/supply-payment-orders-page.tsx
"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Filter, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import type { PaginationMeta } from "@/features/data-table/types";
import { useSupplyPaymentOrders } from "../hooks/use-supply-order-finance";
import {
  SUPPLY_PAYMENT_METHOD_LABELS,
  SUPPLY_PAYMENT_ORDER_STATUS_LABELS,
  supplyPaymentOrderStatusTone,
  type SupplyPaymentMethod,
  type SupplyPaymentOrder,
  type SupplyPaymentOrderMetrics,
} from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "تامین و تامین‌کنندگان" },
  { label: "دستورهای پرداخت" },
];

function methodLabel(order: SupplyPaymentOrder) {
  return (
    order.method_label ??
    SUPPLY_PAYMENT_METHOD_LABELS[order.method as SupplyPaymentMethod] ??
    order.method
  );
}

function isRejected(order: SupplyPaymentOrder) {
  return order.is_rejected === true || order.status === "rejected";
}

function exportOrdersCsv(orders: SupplyPaymentOrder[]) {
  const header = [
    "request_id",
    "invoice",
    "supplier",
    "method",
    "due_date",
    "status",
    "supplier_approved_at",
  ];
  const rows = orders.map((order) => [
    order.supply_order_request_id,
    order.supply_order?.invoice_number ?? "",
    order.supply_order?.supplier?.name ?? order.supplier?.name ?? "",
    methodLabel(order),
    order.due_date,
    order.status_label,
    order.supplier_approved_at ?? "",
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
  link.download = "supply-payment-orders.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SupplyPaymentOrdersPage() {
  const router = useRouter();
  const [showFilter, setShowFilter] = useState(false);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultPageSize: 10 });

  const { data, isLoading } = useSupplyPaymentOrders({
    search: searchQuery,
    page,
    per_page: perPage,
  });

  const orders = data?.data ?? [];
  const meta = data?.meta as
    | (PaginationMeta & { metrics?: SupplyPaymentOrderMetrics })
    | undefined;
  const lastPage = meta?.last_page ?? 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            دستورهای پرداخت
          </h1>
          <p className="text-right text-xs text-gray-500">
            خزانه فقط دستورهای تاییدشده مدیر مالی را اجرا می‌کند؛ مبلغ، روش و
            زمان اجرا از دستور مالی خوانده می‌شود و تغییر آن‌ها در خزانه مجاز
            نیست.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <div className="flex flex-col gap-4 border-b border-gray-200 bg-[#f1f3f5] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              صف اجرای خزانه
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => exportOrdersCsv(orders)}
                disabled={orders.length === 0}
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
        ) : orders.length === 0 ? (
          <p className="bg-white py-16 text-center text-sm text-gray-400">
            موردی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    شناسه درخواست
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    فاکتور
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تامین‌کننده
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    روش پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تاریخ پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    وضعیت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تایید تامین‌کننده
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const rejected = isRejected(order);

                  return (
                    <Fragment key={order.id}>
                      <tr className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50">
                        <td className="p-4 text-gray-600">
                          {order.supply_order_request_id}
                        </td>
                        <td
                          className="p-4 font-mono text-gray-800"
                          dir="ltr"
                        >
                          {order.supply_order?.invoice_number ?? "—"}
                        </td>
                        <td className="p-4 text-gray-800">
                          {order.supply_order?.supplier?.name ??
                            order.supplier?.name ??
                            "—"}
                        </td>
                        <td className="p-4 text-gray-600">
                          {methodLabel(order)}
                        </td>
                        <td className="p-4 text-gray-600">{order.due_date}</td>
                        <td className="p-4">
                          <Badge
                            tone={
                              rejected
                                ? "red"
                                : supplyPaymentOrderStatusTone(order.status)
                            }
                            className="whitespace-nowrap px-4 py-1.5 text-[10px]"
                          >
                            {order.status_label ??
                              SUPPLY_PAYMENT_ORDER_STATUS_LABELS[
                                order.status
                              ] ??
                              order.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-gray-600">
                          {order.supplier_approved_at ?? "—"}
                        </td>
                        <td className="p-4 text-center">
                          {rejected ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="px-6 py-1.5 text-[11px]"
                              onClick={() =>
                                router.push(
                                  `/dashboard/finance/supply-order-payment-orders/${order.id}`
                                )
                              }
                            >
                              بررسی
                            </Button>
                          )}
                        </td>
                      </tr>
                      {rejected && (
                        <tr className="border-b border-gray-100 bg-red-50/40">
                          <td colSpan={8} className="p-4">
                            <div className="flex items-start gap-2">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  {order.rejection_reason_title && (
                                    <h3 className="text-base font-medium tracking-tight text-[#410002] dark:text-[#FFDAD6]">
                                      {order.rejection_reason_title}
                                    </h3>
                                  )}
                                </div>

                                {order.rejection_notes && (
                                  <div className="rounded-2xl text-sm">
                                    <span>{order.rejection_notes}</span>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-medium text-[#690005]/85 dark:text-[#FFB4AB]/90">
                                  {order.rejected_by && (
                                    <div className="inline-flex items-center gap-2">
                                      <span className="opacity-75">
                                        رد شده توسط:
                                      </span>
                                      <span className="rounded-full bg-[#BA1A1A]/10 px-2.5 py-0.5 font-mono text-[#410002] dark:bg-black/25 dark:text-[#FFDAD6]">
                                        {typeof order.rejected_by === "string"
                                          ? order.rejected_by
                                          : typeof order.rejected_by === "object"
                                            ? order.rejected_by.name
                                            : order.rejected_by}
                                      </span>
                                    </div>
                                  )}
                                  {order.rejected_at && (
                                    <div className="inline-flex items-center gap-1.5">
                                      <span>{order.rejected_at}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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
