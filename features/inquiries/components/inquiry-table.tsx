"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Inquiry, INQUIRY_STATUS_LABELS } from "../types";

const columnHelper = createServerColumnHelper<Inquiry>();

interface InquiryTableProps {
  data: Inquiry[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

function statusBadgeClass(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
    case "submitted":
      return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300";
    case "cancelled":
      return "bg-gray-100 text-gray-600 dark:bg-zinc-700 dark:text-gray-300";
    case "expired":
      return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-zinc-700 dark:text-gray-300";
  }
}

export function InquiryTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: InquiryTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("product", {
          header: "محصول",
          cell: (info) => info.getValue()?.name ?? `محصول #${info.row.original.product_id}`,
        }),
        columnHelper.accessor("bundle", {
          header: "باندل",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("is_manual", {
          header: "نوع",
          cell: (info) =>
            info.getValue() ? (
              <span className="text-xs font-medium text-purple-600 dark:text-purple-400">دستی</span>
            ) : (
              <span className="text-xs text-gray-500">خودکار</span>
            ),
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => (
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass(info.getValue())}`}
            >
              {INQUIRY_STATUS_LABELS[info.getValue()]}
            </span>
          ),
        }),
        columnHelper.accessor("created_at", {
          header: "تاریخ",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <Link
              href={`/dashboard/inquiries/${row.original.id}`}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
            >
              مشاهده
            </Link>
          ),
        }),
      ]),
    []
  );

  const table = useServerTable({
    data,
    columns,
    totalRecords,
    pagination,
    sorting,
    onPaginationChange,
    onSortingChange,
  });

  return (
    <DataTable
      table={table}
      isLoading={isLoading}
      loadingMessage="در حال دریافت لیست استعلام‌ها..."
      emptyMessage="استعلامی یافت نشد."
    />
  );
}