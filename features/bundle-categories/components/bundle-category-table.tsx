"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, buildSubRows } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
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
                  className="font-medium text-main-600 hover:underline"
                >
                  {info.getValue()}
                </button>
              );
            }
            return (
              <span className="font-medium text-gray-900">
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
              <div className="flex items-center gap-1">
                {onEdit && (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={() => onEdit(category)}
                  />
                )}
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(category.id)}
                  />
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