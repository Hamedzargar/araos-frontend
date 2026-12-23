"use client";

// features/price-inquiries/components/supply-price-inquiries-page.tsx
import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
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
import { ActionIcon } from "@/components/ui/action-icon";
import { FilterPills } from "@/components/ui/filter-pills";
import { useSupplyPriceInquiries } from "../hooks/use-price-inquiries";
import type { PriceInquiryRequest, PriceInquiryStatus } from "../types";
import { PriceInquiryStatusBadge } from "./price-inquiry-status-badge";

const columnHelper = createServerColumnHelper<PriceInquiryRequest>();

const STATUS_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار استعلام کالا" },
  { value: "quoted", label: "قیمت داده شده" },
  { value: "expired", label: "منقضی" },
  { value: "cancelled", label: "لغو شده" },
];

export function SupplyPriceInquiriesPage() {
  const [status, setStatus] = useState("all");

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

  const { data, isLoading } = useSupplyPriceInquiries({
    page,
    per_page: perPage,
    search: searchQuery,
    status: status === "all" ? undefined : (status as PriceInquiryStatus),
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.display({
          id: "product",
          header: "کالا",
          cell: ({ row }) => {
            const product = row.original.product;
            if (!product) return "—";
            return (
              <div className="flex flex-col items-start gap-0.5">
                <span>{product.name}</span>
                {product.product_type_label && (
                  <span className="text-xs text-gray-500">
                    {product.product_type_label}
                  </span>
                )}
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "requester",
          header: "درخواست‌کننده",
          cell: ({ row }) => row.original.requester?.name ?? "—",
        }),
        columnHelper.accessor("quantity", {
          header: "تعداد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => (
            <PriceInquiryStatusBadge
              status={info.getValue()}
              label={info.row.original.status_label}
            />
          ),
        }),
        columnHelper.display({
          id: "quotes",
          header: "تعداد قیمت",
          cell: ({ row }) => (row.original.quotes ?? []).length,
        }),
        columnHelper.accessor("expires_at", {
          header: "انقضا",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={Eye}
              label="مشاهده"
              tone="blue"
              href={`/dashboard/price-inquiries/${
                row.original.active_price_inquiry?.id ?? row.original.id
              }`}
            />
          ),
        }),
      ]),
    []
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
        title="صف استعلام کالا"
        description="درخواست‌های استعلام کالای ۲۴ ساعته ارسال‌شده از فروش"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterPills
          options={STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
        />
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی کالا..."
        />
      </div>

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت درخواست‌ها..."
        emptyMessage="درخواستی یافت نشد."
      />
    </div>
  );
}
