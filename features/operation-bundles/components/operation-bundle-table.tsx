"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import type { OperationBundleListItem } from "../types";
import { OperationBundleStatusBadge } from "./operation-bundle-status-badge";

const columnHelper = createServerColumnHelper<OperationBundleListItem>();

interface OperationBundleTableProps {
  data: OperationBundleListItem[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

export function OperationBundleTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: OperationBundleTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", {
          header: "نام باندل",
          cell: (info) => (
            <Link
              href={`/dashboard/operations/bundles/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("bundle_type_label", {
          header: "نوع",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => <OperationBundleStatusBadge status={info.getValue()} />,
        }),
        columnHelper.accessor("created_at", {
          header: "تاریخ ایجاد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("updated_at", {
          header: "آخرین تغییر",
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
              href={`/dashboard/operations/bundles/${row.original.id}`}
            />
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
      loadingMessage="در حال دریافت لیست باندل‌ها..."
      emptyMessage="باندلی یافت نشد."
    />
  );
}
