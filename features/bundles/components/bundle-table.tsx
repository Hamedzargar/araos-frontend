"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye, Pencil, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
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
        columnHelper.accessor("out_of_stock", {
          header: "وضعیت",
          cell: (info) =>
            info.getValue() ? (
              <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                ناموجود
              </span>
            ) : (
              <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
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
                <div className="flex items-center gap-1">
                  {onArchive && (
                    <ActionIcon
                      icon={ArchiveRestore}
                      label="بازگردانی"
                      tone="green"
                      onClick={() => onArchive(bundle.id, false)}
                    />
                  )}
                  {onDelete && (
                    <ActionIcon
                      icon={Trash2}
                      label="حذف"
                      tone="red"
                      onClick={() => onDelete(bundle.id)}
                    />
                  )}
                </div>
              );
            }
            return (
              <div className="flex items-center gap-1">
                <ActionIcon
                  icon={Eye}
                  label="مشاهده"
                  tone="blue"
                  href={`/dashboard/bundles/${bundle.id}`}
                />
                <ActionIcon
                  icon={Pencil}
                  label="ویرایش"
                  tone="blue"
                  href={`/dashboard/bundles/${bundle.id}/edit`}
                />
                {onArchive && (
                  <ActionIcon
                    icon={Archive}
                    label="بایگانی"
                    tone="amber"
                    onClick={() => onArchive(bundle.id, true)}
                  />
                )}
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(bundle.id)}
                  />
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