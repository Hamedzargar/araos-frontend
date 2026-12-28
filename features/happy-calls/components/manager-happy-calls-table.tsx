"use client";

import { useMemo } from "react";
import { PhoneCall } from "lucide-react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Button } from "@/components/ui/button";
import type { HappyCall } from "../types";

const columnHelper = createServerColumnHelper<HappyCall>();

interface ManagerHappyCallsTableProps {
  data: HappyCall[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onAssign: (call: HappyCall) => void;
  isLoading?: boolean;
}

export function ManagerHappyCallsTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onAssign,
  isLoading = false,
}: ManagerHappyCallsTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "customer",
          header: "مشتری",
          cell: ({ row }) =>
            row.original.customer?.trade_name ??
            row.original.customer?.legal_name ??
            `مشتری #${row.original.customer?.id ?? "—"}`,
        }),
        // sady: تنها کد نمایشی = کد سفارش (شناسه فاکتور)
        columnHelper.display({
          id: "order_code",
          header: "کد سفارش",
          cell: ({ row }) => (
            <span dir="ltr">{row.original.invoice_id}</span>
          ),
        }),
        columnHelper.display({
          id: "organization_unit",
          header: "واحد سازمانی",
          cell: ({ row }) =>
            row.original.organization_unit_label ??
            row.original.organization_unit ??
            "—",
        }),
        columnHelper.display({
          id: "delivered_at",
          header: "تاریخ تحویل",
          cell: ({ row }) => row.original.delivered_at ?? "—",
        }),
        columnHelper.display({
          id: "receiver_name",
          header: "تحویل‌گیرنده",
          cell: ({ row }) => row.original.receiver_name ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            // sady: دکمه تخصیص کارشناس CRM در ستون عملیات
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="min-w-32 px-5"
              onClick={() => onAssign(row.original)}
            >
              <PhoneCall className="h-4 w-4" />
              تخصیص کارشناس CRM
            </Button>
          ),
        }),
      ]),
    [onAssign]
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
      loadingMessage="در حال دریافت سفارش‌ها..."
      emptyMessage="سفارش بدون کارشناس CRM وجود ندارد."
    />
  );
}
