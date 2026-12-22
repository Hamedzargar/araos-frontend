"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Archive, Trash2, Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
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
  /** Whether the current admin may manage (edit/archive/delete) this product. */
  canManageProduct?: (product: Product) => boolean;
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
  canManageProduct,
  isArchivedView = false,
  isLoading = false,
}: ProductTableProps) {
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
            <span className="font-medium text-gray-900">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.accessor("sku", {
          header: "SKU",
          cell: (info) =>
            info.getValue() ? (
              <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">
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
            const canManage = canManageProduct?.(product) ?? true;
            return (
              <div className="flex items-center gap-1">
                {canManage ? (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={onEdit ? () => onEdit(product) : undefined}
                    href={onEdit ? undefined : `/dashboard/products/${product.id}`}
                  />
                ) : (
                  <ActionIcon
                    icon={Eye}
                    label="مشاهده"
                    tone="gray"
                    href={`/dashboard/products/${product.id}`}
                  />
                )}
                {canManage && !isArchivedView && onArchive && (
                  <ActionIcon
                    icon={Archive}
                    label="آرشیو"
                    tone="amber"
                    onClick={() => onArchive(product.id)}
                  />
                )}
                {canManage && onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(product.id)}
                  />
                )}
              </div>
            );
          },
        }),
      ]),
    [isArchivedView, onEdit, onArchive, onDelete, canManageProduct]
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