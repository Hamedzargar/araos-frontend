"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { LinkButton } from "@/components/ui/link-button";
import { formatPrice } from "@/lib/utils";
import { formatBundleLeadTime } from "@/features/bundles/types/bundle.types";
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
          header: "نام محصول",
          cell: (info) => (
            <Link
              href={`/dashboard/operations/bundles/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("bundle_category", {
          header: "دسته‌بندی",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("bundle_price", {
          header: "قیمت فروشگاه",
          cell: (info) => {
            const rial = info.getValue()?.rial ?? null;
            return rial != null ? `${formatPrice(rial)} ریال` : "—";
          },
        }),
        // sady: ستون وضعیت عملیات
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => <OperationBundleStatusBadge status={info.getValue()} />,
        }),
        columnHelper.accessor("bundle_sepidar_code", {
          header: "کد سپیدار",
          cell: (info) =>
            info.getValue() ? (
              <code
                className="rounded bg-gray-100 px-1.5 py-0.5 text-xs"
                dir="ltr"
              >
                {info.getValue()}
              </code>
            ) : (
              "—"
            ),
        }),
        columnHelper.display({
          id: "lead_time",
          header: "زمان تامین",
          cell: ({ row }) =>
            formatBundleLeadTime(
              row.original.lead_time_normal,
              row.original.lead_time_vip
            ) ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <LinkButton
              href={`/dashboard/operations/bundles/${row.original.id}`}
              variant="primary"
              size="sm"
              className="min-w-24 px-5"
            >
              جزییات
            </LinkButton>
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
      loadingMessage="در حال دریافت لیست محصولات..."
      emptyMessage="محصولی یافت نشد."
    />
  );
}
