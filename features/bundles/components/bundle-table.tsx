"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import type { Bundle } from "../types/bundle.types";

const columnHelper = createServerColumnHelper<Bundle>();

interface BundleTableProps {
  data: Bundle[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onArchive?: (id: number, archive: boolean) => void;
  onDelete?: (id: number) => void;
  isArchivedView?: boolean;
  isLoading?: boolean;
}

export function BundleTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onArchive,
  onDelete,
  isArchivedView = false,
  isLoading = false,
}: BundleTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام باندل",
          cell: (info) => (
            <Link
              href={`/dashboard/bundles/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline dark:text-main-400"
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
        columnHelper.accessor("out_of_stock", {
          header: "وضعیت",
          cell: (info) =>
            info.getValue() ? (
              <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/40 dark:text-red-300">
                ناموجود
              </span>
            ) : (
              <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">
                موجود
              </span>
            ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const bundle = row.original;
            if (isArchivedView) {
              return (
                <div className="flex items-center gap-3">
                  {onArchive && (
                    <button
                      type="button"
                      onClick={() => onArchive(bundle.id, false)}
                      className="text-xs font-semibold text-green-600 hover:text-green-800"
                    >
                      بازگردانی
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(bundle.id)}
                      className="text-xs font-semibold text-red-600 hover:text-red-800"
                    >
                      حذف
                    </button>
                  )}
                </div>
              );
            }
            return (
              <div className="flex items-center gap-3">
                <Link
                  href={`/dashboard/bundles/${bundle.id}`}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                >
                  مشاهده
                </Link>
                <Link
                  href={`/dashboard/bundles/${bundle.id}/edit`}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                >
                  ویرایش
                </Link>
                {onArchive && (
                  <button
                    type="button"
                    onClick={() => onArchive(bundle.id, true)}
                    className="text-xs font-semibold text-amber-600 hover:text-amber-800"
                  >
                    بایگانی
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(bundle.id)}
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
    [isArchivedView, onArchive, onDelete]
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
      loadingMessage="در حال دریافت لیست باندل‌ها..."
      emptyMessage="باندلی یافت نشد."
    />
  );
}