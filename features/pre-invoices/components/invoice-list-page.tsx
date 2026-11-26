"use client";

// features/pre-invoices/components/invoice-list-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { usePreInvoiceList } from "../hooks/use-pre-invoices";
import {
  INVOICE_STAGES,
  SETTLEMENT_STATUSES,
  type PreInvoiceStage,
  type SettlementStatus,
} from "../types";
import { PreInvoiceOrderCard } from "./pre-invoice-order-card";

export function InvoiceListPage() {
  const router = useRouter();
  const [stage, setStage] = useState<PreInvoiceStage>("all");
  const [settlementStatus, setSettlementStatus] =
    useState<SettlementStatus>("all");

  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    handlePaginationChange,
    resetToFirstPage,
  } = useDataTableParams({ defaultPageSize: 15 });

  const { data, isLoading } = usePreInvoiceList({
    type: "invoice",
    page,
    per_page: perPage,
    stage,
    settlement_status: settlementStatus,
    search: searchQuery,
  });

  const cards = data?.data ?? [];
  const stages = data?.meta?.stages;
  const lastPage = data?.meta?.last_page ?? 1;

  const filterOptions = INVOICE_STAGES.map((option) => ({
    value: option.value,
    label: option.label,
    count: stages?.[option.value],
  }));

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2">
        <div className="mt-2 text-right">
          <h1 className="mb-1 text-xl font-bold text-gray-900">
            فاکتورها و سفارش‌های قطعی
          </h1>
          <p className="text-xs text-gray-500">
            به‌محض ثبت پرداخت، پیش‌فاکتور بسته و فاکتور ساخته می‌شود.
          </p>
        </div>
      </div>

      <div className="h-px w-full bg-gray-200" />

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <FilterPills
            options={filterOptions}
            value={stage}
            onChange={(value) => {
              setStage(value);
              resetToFirstPage();
            }}
          />
          <FilterPills
            options={SETTLEMENT_STATUSES}
            value={settlementStatus}
            onChange={(value) => {
              setSettlementStatus(value);
              resetToFirstPage();
            }}
          />
        </div>
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جستجوی فاکتور"
        />
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : cards.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">
          فاکتوری یافت نشد.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {cards.map((card) => (
            <PreInvoiceOrderCard
              key={card.id}
              card={card}
              openVariant="default"
              onOpen={() => router.push(`/dashboard/pre-invoices/${card.id}`)}
              onProjectDetails={() =>
                router.push(`/dashboard/pre-invoices/${card.id}/document`)
              }
            />
          ))}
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
  );
}
