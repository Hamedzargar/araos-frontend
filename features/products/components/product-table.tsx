"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Archive, ArchiveRestore, Trash2, Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { formatPrice } from "@/lib/utils";
import { Product } from "../types/product.types";

const columnHelper = createServerColumnHelper<Product>();

/** Converts a rial amount to toman and formats it with thousands separators. */
function formatToman(value: number | string | null | undefined): string {
  if (value == null || value === "") return "";
  const rial = Number(value);
  if (Number.isNaN(rial)) return "";
  return formatPrice(Math.round(rial / 10));
}

interface ProductTableProps {
  data: Product[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onEdit?: (product: Product) => void;
  onArchive?: (product: Product) => void;
  onUnarchive?: (id: number) => void;
  onDelete?: (id: number) => void;
  /** Whether the current admin may manage (edit/archive/delete) this product. */
  canManageProduct?: (product: Product) => boolean;
  isSuperAdmin?: boolean;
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
  onUnarchive,
  onDelete,
  canManageProduct,
  isSuperAdmin = false,
  isArchivedView = false,
  isLoading = false,
}: ProductTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        // sady: ستون شناسه فقط از نمایش جدول حذف شد؛ id در داده و عملیات دست‌نخورده است
        columnHelper.accessor("name", {
          header: "نام کالا",
          cell: (info) => {
            const product = info.row.original;
            return (
              <div className="flex flex-col items-start gap-1">
                <span className="font-medium text-gray-900">
                  {info.getValue()}
                </span>
                {product.sku && (
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">
                    {product.sku}
                  </code>
                )}
              </div>
            );
          },
        }),
        columnHelper.accessor("product_sepidar_code", {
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
        columnHelper.display({
          id: "creator",
          header: "مالک",
          cell: ({ row }) =>
            row.original.creator?.full_name ??
            (row.original.created_by != null
              ? `#${row.original.created_by}`
              : "—"),
        }),
        columnHelper.accessor("sale_price", {
          header: "قیمت فروش",
          cell: (info) => {
            const product = info.row.original;
            const min = product.sale_price_min ?? product.sale_price;
            const max = product.sale_price_max ?? product.sale_price;
            if (min == null && max == null) return "—";
            const minLabel = formatToman(min);
            const maxLabel = formatToman(max);
            if (min == null) return `${maxLabel} تومان`;
            if (max == null) return `${minLabel} تومان`;
            if (Number(min) === Number(max)) return `${minLabel} تومان`;
            return `از ${minLabel} تا ${maxLabel} تومان`;
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const product = row.original;
            const canManage = canManageProduct?.(product) ?? true;
            return (
              <div className="flex items-center gap-1">
                {/* sady: دکمه مشاهده جزییات کالا برای همه کاربران مجاز */}
                <ActionIcon
                  icon={Eye}
                  label="مشاهده"
                  tone="gray"
                  href={`/dashboard/products/${product.id}/view`}
                />
                {canManage && (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={onEdit ? () => onEdit(product) : undefined}
                    href={onEdit ? undefined : `/dashboard/products/${product.id}`}
                  />
                )}
                {canManage && !isArchivedView && onArchive && (
                  <ActionIcon
                    icon={Archive}
                    label="آرشیو"
                    tone="amber"
                    onClick={() => onArchive(product)}
                  />
                )}
                {canManage && isArchivedView && onUnarchive && (
                  <ActionIcon
                    icon={ArchiveRestore}
                    label="خروج از بایگانی"
                    tone="green"
                    onClick={() => onUnarchive(product.id)}
                  />
                )}
                {isSuperAdmin && isArchivedView && onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    disabled={!product.is_archived}
                    onClick={() => onDelete(product.id)}
                  />
                )}
              </div>
            );
          },
        }),
      ]),
    [
      isArchivedView,
      onEdit,
      onArchive,
      onUnarchive,
      onDelete,
      canManageProduct,
      isSuperAdmin,
    ]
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
      loadingMessage="در حال دریافت لیست کالاها..."
      emptyMessage="کالایی یافت نشد."
    />
  );
}