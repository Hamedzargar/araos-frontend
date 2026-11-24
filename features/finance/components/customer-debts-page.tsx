// features/finance/components/customer-debts-page.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { Modal } from "@/components/ui/modal";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { formatPrice } from "@/lib/utils";
import { useCustomerDebt, useCustomerDebts } from "../hooks/use-customer-debts";
import type { CustomerDebtRow } from "../types";

const BREADCRUMBS = [
  { label: "داشبورد", href: "/dashboard" },
  { label: "واحد مالی" },
  { label: "بدهی‌های مشتریان" },
];

function customerName(row: CustomerDebtRow) {
  return row.customer?.legal_name ?? row.customer_name ?? "—";
}

function customerId(row: CustomerDebtRow) {
  return row.customer_id ?? row.customer?.id ?? null;
}

export function CustomerDebtsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
  } = useDataTableParams({ defaultPageSize: 10 });

  const { data, isLoading } = useCustomerDebts({
    search: searchQuery,
    page,
    per_page: perPage,
  });
  const { data: detail, isLoading: detailLoading } = useCustomerDebt(
    selectedId ?? 0
  );

  const rows = data?.data ?? [];
  const meta = data?.meta;
  const lastPage = meta?.last_page ?? 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <Breadcrumbs items={BREADCRUMBS} />
        <div className="mt-4 flex flex-col gap-2">
          <h1 className="text-right text-xl font-bold text-gray-900">
            بدهی‌های مشتریان
          </h1>
          <p className="text-right text-xs text-gray-500">
            نمای مشتری‌محور بدهی‌ها، مبالغ معوق، کیف پول و پرداخت‌های نیازمند
            تصمیم.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">لیست بدهی‌ها</h2>
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جستجوی مشتری..."
          />
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : rows.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">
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
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    کل بدهی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    بدهی معوق
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    نیازمند تصمیم
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    سررسید بعدی
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    آخرین پرداخت
                  </th>
                  <th className="whitespace-nowrap p-4 font-bold text-gray-900">
                    موجودی کیف پول
                  </th>
                  <th className="whitespace-nowrap p-4 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const id = customerId(row);
                  return (
                    <tr
                      key={id ?? index}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td className="p-4 text-gray-800">{customerName(row)}</td>
                      <td className="p-4 text-gray-800">
                        {formatPrice(row.total_debt)} ریال
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(row.overdue_debt)} ریال
                      </td>
                      <td className="p-4">
                        <Badge
                          tone={
                            row.decision_required_count > 0 ? "amber" : "gray"
                          }
                        >
                          {formatPrice(row.decision_required_count)}
                        </Badge>
                      </td>
                      <td className="p-4 text-gray-600">
                        {row.next_due_date ?? "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {row.last_payment_date ?? "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {formatPrice(row.wallet_balance)} ریال
                      </td>
                      <td className="p-4 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!id}
                          onClick={() => setSelectedId(id)}
                        >
                          جزییات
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
          <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-xs text-gray-600">
            <span>
              صفحه <span className="font-medium text-gray-900">{page}</span> از{" "}
              <span className="font-medium text-gray-900">{lastPage}</span>
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex - 1,
                  })
                }
              >
                قبلی
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() =>
                  handlePaginationChange({
                    ...pagination,
                    pageIndex: pagination.pageIndex + 1,
                  })
                }
              >
                بعدی
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={selectedId != null}
        onClose={() => setSelectedId(null)}
        title="جزییات بدهی مشتری"
      >
        {detailLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : detail ? (
          <div className="flex flex-col gap-3">
            <InfoTile
              label="مشتری"
              value={detail.customer?.legal_name ?? detail.customer_name ?? "—"}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoTile
                label="کل بدهی"
                value={`${formatPrice(detail.total_debt ?? 0)} ریال`}
              />
              <InfoTile
                label="بدهی معوق"
                value={`${formatPrice(detail.overdue_debt ?? 0)} ریال`}
              />
              <InfoTile
                label="نیازمند تصمیم"
                value={formatPrice(detail.decision_required_count ?? 0)}
              />
              <InfoTile
                label="موجودی کیف پول"
                value={`${formatPrice(detail.wallet_balance ?? 0)} ریال`}
              />
              <InfoTile
                label="سررسید بعدی"
                value={detail.next_due_date ?? "—"}
              />
              <InfoTile
                label="آخرین پرداخت"
                value={detail.last_payment_date ?? "—"}
              />
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-400">
            اطلاعاتی یافت نشد.
          </p>
        )}
      </Modal>
    </div>
  );
}
