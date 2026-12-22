// features/credits/components/sale-credit-listing-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Filter, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { usePreInvoiceList } from "@/features/pre-invoices/hooks/use-pre-invoices";
import type { PreInvoiceCard } from "@/features/pre-invoices/types";
import {
  canManageSalesCredits,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice } from "@/lib/utils";
import { CreditGeneratedCodeModal } from "./credit-generated-code-modal";
import { CreditStatusBadge } from "./credit-status-badge";
import type { CreditStatus } from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد عملیات" },
  { label: "واحد فروش" },
  { label: "اعتبارات سفارش مشتریان" },
];

type StatusFilter = CreditStatus | "all" | "none";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "requested", label: "در انتظار تایید مشتری" },
  { value: "customer_confirmed", label: "تایید مشتری" },
  { value: "signed_document_uploaded", label: "در انتظار تایید مالی" },
  { value: "approved", label: "تایید شده" },
  { value: "rejected", label: "رد شده" },
  { value: "consumed", label: "مصرف شده" },
  { value: "paid", label: "پرداخت شده" },
  { value: "cancelled", label: "لغو شده" },
  { value: "none", label: "بدون اعتبار" },
];

/** A card has a credit only when a request exists (`action = "view"`). */
function hasCredit(card: PreInvoiceCard) {
  return Boolean(
    card.credit && card.credit.action !== "request" && card.credit.status
  );
}

function exportCardsCsv(cards: PreInvoiceCard[]) {
  const header = [
    "order_number",
    "order",
    "customer",
    "amount",
    "delivery_date",
    "credit_status",
  ];
  const rows = cards.map((card) => [
    card.order_number,
    card.items.map((item) => item.bundle?.name).filter(Boolean).join(" | "),
    card.customer?.legal_name ?? "",
    card.total,
    card.items[0]?.delivery_date ?? "",
    card.credit?.status_label ?? "بدون اعتبار",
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
  link.download = "sale-credits.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SaleCreditListingPage() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageSalesCredits(permissions);
  const [showFilter, setShowFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultPageSize: 10 });

  const { data, isLoading } = usePreInvoiceList({
    type: "pre_invoice",
    page,
    per_page: perPage,
    search: searchQuery,
  });

  const cards = data?.data ?? [];
  const meta = data?.meta;
  const lastPage = meta?.last_page ?? 1;

  const filteredCards = cards.filter((card) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "none") return !hasCredit(card);
    return card.credit?.status === statusFilter;
  });

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            اعتبارات سفارش مشتریان
          </h1>
          <p className="text-right text-xs text-gray-500">
            ثبت درخواست توسط مدیر فروش؛ تصمیم نهایی با واحد مالی
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200">
        <div className="flex items-center justify-between border-b border-gray-200 bg-[#f8f9fa] p-4">
          <h2 className="text-base font-bold text-gray-900">
            درخواست‌های اعتبار
          </h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => exportCardsCsv(filteredCards)}
              disabled={filteredCards.length === 0}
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

        <div className="flex flex-wrap justify-end gap-2 border-b border-gray-200 bg-white p-3">
          <FilterPills
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as StatusFilter)}
          />
        </div>

        {showFilter && (
          <div className="border-b border-gray-200 bg-white p-3">
            <DataTableSearch
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="جستجوی فاکتور، مشتری یا سفارش..."
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : filteredCards.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">
            موردی یافت نشد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    شماره سفارش
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    سفارش
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مشتری
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    مبلغ
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    تاریخ تحویل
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
                {filteredCards.map((card) => {
                  const credit = card.credit;
                  const showCredit = hasCredit(card);
                  const isCancelled = card.status === "cancelled";
                  const canRequest =
                    canManage &&
                    !isCancelled &&
                    (!credit ||
                      credit.action === "request" ||
                      credit.can_request);
                  return (
                    <tr
                      key={card.id}
                      className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                    >
                      <td
                        className="p-4 font-mono text-gray-600"
                        dir="ltr"
                      >
                        {card.order_number}
                      </td>
                      <td className="p-4 text-gray-800">
                        {card.items
                          .map((item) => item.bundle?.name)
                          .filter(Boolean)
                          .join("، ") || "—"}
                      </td>
                      <td className="p-4 text-gray-800">
                        {card.customer?.legal_name ?? "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(card.total)} ریال
                      </td>
                      <td className="p-4 text-gray-600">
                        {card.items[0]?.delivery_date ?? "—"}
                      </td>
                      <td className="p-4">
                        {credit && showCredit ? (
                          <CreditStatusBadge
                            status={credit.status as CreditStatus}
                            label={credit.status_label ?? undefined}
                            className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                          />
                        ) : (
                          <Badge
                            tone="gray"
                            className="whitespace-nowrap border border-gray-300 bg-white px-4 py-1.5 text-[10px]"
                          >
                            بدون اعتبار
                          </Badge>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {isCancelled && !showCredit ? (
                            <span className="text-gray-400">-</span>
                          ) : canRequest ? (
                            <Button
                              variant="default"
                              size="sm"
                              className="bg-[#1f2937] px-4 py-1.5 text-[11px] hover:bg-gray-800"
                              onClick={() =>
                                router.push(
                                  `/dashboard/sales/credits/request?invoice=${card.id}`
                                )
                              }
                            >
                              ثبت درخواست
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="px-6 py-1.5 text-[11px]"
                              onClick={() =>
                                router.push(`/dashboard/sales/credits/${card.id}`)
                              }
                            >
                              بررسی
                            </Button>
                          )}
                          {credit?.credit_code && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="px-4 py-1.5 text-[11px]"
                              onClick={() =>
                                setSelectedCode(credit.credit_code ?? null)
                              }
                            >
                              کپی کد
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-[#f8f9fa] p-3">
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
            <span className="text-xs text-gray-500">
              نمایش {meta?.from ?? 0} از {meta?.total ?? 0} مورد
            </span>
          </div>
        )}
      </div>

      <CreditGeneratedCodeModal
        code={selectedCode}
        onClose={() => setSelectedCode(null)}
      />
    </div>
  );
}
