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
import type { ExtraFee } from "../types";

const columnHelper = createServerColumnHelper<ExtraFee>();

interface ExtraFeeTableProps {
  data: ExtraFee[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
}

export function ExtraFeeTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onDelete,
  isLoading = false,
}: ExtraFeeTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام هزینه",
          cell: (info) => (
            <Link
              href={`/dashboard/extra-fees/${info.row.original.id}/edit`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("type", {
          header: "نوع",
          cell: (info) =>
            info.getValue() === "flat" ? "مبلغ ثابت" : "درصد",
        }),
        columnHelper.accessor("value", {
          header: "مقدار",
          cell: (info) => {
            const row = info.row.original;
            return row.type === "flat"
              ? `${Number(row.value).toLocaleString()}`
              : `${Number(row.value)}٪`;
          },
        }),
        columnHelper.accessor("visibility", {
          header: "نمایش",
          cell: (info) => (info.getValue() === "public" ? "عمومی" : "خصوصی"),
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
            const fee = row.original;
            return (
              <div className="flex items-center gap-1">
                <ActionIcon
                  icon={Pencil}
                  label="ویرایش"
                  tone="blue"
                  href={`/dashboard/extra-fees/${fee.id}/edit`}
                />
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(fee.id)}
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
      loadingMessage="در حال دریافت لیست هزینه‌ها..."
      emptyMessage="هزینه‌ای یافت نشد."
    />
  );
}