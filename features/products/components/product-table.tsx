"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Product } from "../types/product.types";

const columnHelper = createServerColumnHelper<Product>();

interface ProductTableProps {
  data: Product[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onEdit?: (product: Product) => void;
  onArchive?: (id: number) => void;
  onDelete?: (id: number) => void;
  isArchivedView?: boolean;
  isLoading?: boolean;
}

export function ProductTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onEdit,
  onArchive,
  onDelete,
  isArchivedView = false,
  isLoading = false,
}: ProductTableProps) {
  const router = useRouter();

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام محصول",
          cell: (info) => (
            <span className="font-medium text-gray-900 dark:text-white">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("sku", {
          header: "SKU",
          cell: (info) =>
            info.getValue() ? (
              <code className="text-xs bg-gray-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                {info.getValue()}
              </code>
            ) : (
              "—"
            ),
        }),
        columnHelper.accessor("product_type_label", {
          header: "نوع",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("brand", {
          header: "برند",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("category", {
          header: "دسته‌بندی",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("lowest_valid_price", {
          id: "lowest_valid_price",
          header: "کمترین قیمت",
          cell: (info) =>
            info.getValue() != null ? Number(info.getValue()).toLocaleString() : "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const product = row.original;
            return (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onEdit
                      ? onEdit(product)
                      : router.push(`/dashboard/products/${product.id}`)
                  }
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                >
                  ویرایش
                </button>
                {!isArchivedView && onArchive && (
                  <button
                    type="button"
                    onClick={() => onArchive(product.id)}
                    className="text-xs font-semibold text-amber-600 hover:text-amber-800"
                  >
                    بایگانی
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(product.id)}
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
    [isArchivedView, onEdit, onArchive, onDelete, router]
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