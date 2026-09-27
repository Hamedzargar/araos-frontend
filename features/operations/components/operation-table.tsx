"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import type { Operation } from "../types";

const columnHelper = createServerColumnHelper<Operation>();

interface OperationTableProps {
  data: Operation[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
}

export function OperationTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onDelete,
  isLoading = false,
}: OperationTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام عملیات",
          cell: (info) => (
            <Link
              href={`/dashboard/operations/${info.row.original.id}/edit`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("price", {
          header: "قیمت",
          cell: (info) =>
            info.getValue() != null ? Number(info.getValue()).toLocaleString() : "—",
        }),
        columnHelper.accessor("group", {
          header: "گروه",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("is_active", {
          header: "وضعیت",
          cell: (info) =>
            info.getValue() === false ? (
              <span className="text-xs text-gray-400">غیرفعال</span>
            ) : (
              <span className="text-xs text-green-600">فعال</span>
            ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const op = row.original;
            return (
              <div className="flex items-center gap-1">
                <ActionIcon
                  icon={Pencil}
                  label="ویرایش"
                  tone="blue"
                  href={`/dashboard/operations/${op.id}/edit`}
                />
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(op.id)}
                  />
                )}
              </div>
            );
          },
        }),
      ]),
    [onDelete]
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
      loadingMessage="در حال دریافت لیست عملیات..."
      emptyMessage="عملیاتی یافت نشد."
    />
  );
}