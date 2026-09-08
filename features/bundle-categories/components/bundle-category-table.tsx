"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, buildSubRows } from "@/features/data-table";
import type { BundleCategory } from "../types";

const columnHelper = createServerColumnHelper<BundleCategory>();

interface BundleCategoryTableProps {
  data: BundleCategory[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isNested?: boolean;
  onEdit?: (category: BundleCategory) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
}

export function BundleCategoryTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isNested = true,
  onEdit,
  onDelete,
  isLoading = false,
}: BundleCategoryTableProps) {
  const nestedData = isNested ? buildSubRows(data) : data;
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام دسته‌بندی",
          cell: (info) => {
            const category = info.row.original;
            if (onEdit) {
              return (
                <button
                  type="button"
                  onClick={() => onEdit(category)}
                  className="font-medium text-main-600 hover:underline dark:text-main-400"
                >
                  {info.getValue()}
                </button>
              );
            }
            return (
              <span className="font-medium text-gray-900 dark:text-white">
                {info.getValue()}
              </span>
            );
          },
        }),
        columnHelper.accessor("slug", {
          header: "اسلاگ",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const category = row.original;
            return (
              <div className="flex items-center gap-3">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                  >
                    ویرایش
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(category.id)}
                    className="text-xs font-semibold text-red-600 hover:text-red-800"
                  >
                    حذف
                  </button>
                )}
              </div>
            );
          },
        }),
      ]),
    [onDelete, onEdit]
  );

  const table = useServerTable({
    data: nestedData,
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
      isNested={isNested}
      loadingMessage="در حال دریافت لیست دسته‌بندی‌ها..."
      emptyMessage="دسته‌بندی‌ای یافت نشد."
    />
  );
}