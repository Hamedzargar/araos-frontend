"use client";

// features/supplier-accounting/components/supplier-accounting-list-page.tsx
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useSupplierAccountingList } from "../hooks/use-supplier-accounting";
import type { SupplierAccountingRow } from "../types";

const columnHelper = createServerColumnHelper<SupplierAccountingRow>();

function money(value: number | null | undefined) {
  return `${formatPrice(value ?? 0)} ریال`;
}

export function SupplierAccountingListPage() {
  const router = useRouter();
  const {
    page,
    perPage,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useSupplierAccountingList({
    page,
    per_page: perPage,
    search: searchQuery,
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "supplier",
          header: "تامین‌کننده",
          cell: ({ row }) => (
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-gray-900">
                {row.original.supplier?.name ?? "—"}
              </span>
              {row.original.supplier?.legal_name && (
                <span className="text-xs text-gray-500">
                  {row.original.supplier.legal_name}
                </span>
              )}
            </div>
          ),
        }),
        columnHelper.accessor("total_purchase", {
          header: "کل خرید",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("total_paid", {
          header: "پرداخت‌شده",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("total_debt", {
          header: "بدهی",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("open_purchase", {
          header: "خرید باز",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("credit_balance", {
          header: "اعتبار",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("overpaid_amount", {
          header: "اضافه پرداخت",
          cell: (info) => money(info.getValue()),
        }),
        columnHelper.accessor("open_orders_count", {
          header: "سفارش‌های باز",
          cell: (info) => info.getValue() ?? 0,
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="min-w-24 px-5"
              onClick={() =>
                router.push(
                  `/dashboard/supplier-accounting/${row.original.supplier.id}`
                )
              }
            >
              جزییات
            </Button>
          ),
        }),
      ]),
    [router]
  );

  const table = useServerTable({
    data: data?.data ?? [],
    columns,
    totalRecords: data?.meta?.total ?? 0,
    pagination,
    sorting,
    onPaginationChange: handlePaginationChange,
    onSortingChange: handleSortingChange,
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="حساب تامین‌کنندگان"
        description="خرید، پرداخت، بدهی و اعتبار هر تامین‌کننده"
      />

      <div className="flex items-center justify-end">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی تامین‌کننده..."
        />
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت حساب تامین‌کنندگان..."
        emptyMessage="تامین‌کننده‌ای یافت نشد."
      />
    </div>
  );
}
