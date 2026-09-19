"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { AuditLog } from "../types";

const columnHelper = createServerColumnHelper<AuditLog>();

function shortClass(full?: string | null): string {
  if (!full) return "—";
  const parts = full.split("\\");
  return parts[parts.length - 1] || full;
}

export interface AuditLogTableProps {
  data: AuditLog[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onView?: (log: AuditLog) => void;
  isLoading?: boolean;
}

export function AuditLogTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onView,
  isLoading = false,
}: AuditLogTableProps) {
  const columns = useMemo(
    () => [
      columnHelper.accessor("id", {
        header: "شناسه",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("action", {
        header: "رویداد",
        cell: (info) => (
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.display({
        id: "actor",
        header: "بازیگر",
        cell: ({ row }) => {
          const log = row.original;
          return (
            <div className="text-sm">
              <span className="text-gray-900">{shortClass(log.actor_type)}</span>
              {log.actor_id != null && (
                <span className="text-gray-500"> #{log.actor_id}</span>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: "subject",
        header: "موضوع",
        cell: ({ row }) => {
          const log = row.original;
          return (
            <div className="text-sm">
              <span className="text-gray-900">{shortClass(log.subject_type)}</span>
              {log.subject_id != null && (
                <span className="text-gray-500"> #{log.subject_id}</span>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: "created_at",
        header: "تاریخ",
        cell: ({ row }) => {
          const value = row.original.created_at;
          return value
            ? new Date(value).toLocaleString("fa-IR", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—";
        },
      }),
      columnHelper.display({
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onView?.(row.original)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              جزئیات
            </button>
          </div>
        ),
      }),
    ],
    [onView]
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
      loadingMessage="در حال دریافت گزارش رویدادها..."
      emptyMessage="رویدادی یافت نشد."
    />
  );
}