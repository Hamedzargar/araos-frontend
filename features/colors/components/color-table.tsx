"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { Badge } from "@/components/ui/badge";
import { ActionIcon } from "@/components/ui/action-icon";
import type { Color } from "../types";

const columnHelper = createServerColumnHelper<Color>();

interface ColorTableProps {
  data: Color[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onEdit?: (color: Color) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
}

export function ColorTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onEdit,
  onDelete,
  isLoading = false,
}: ColorTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام رنگ",
          cell: (info) => {
            const color = info.row.original;
            const label = (
              <span className="inline-flex items-center gap-2">
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-gray-200"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="font-medium text-gray-900">{info.getValue()}</span>
              </span>
            );
            if (onEdit) {
              return (
                <button
                  type="button"
                  onClick={() => onEdit(color)}
                  className="hover:underline"
                >
                  {label}
                </button>
              );
            }
            return label;
          },
        }),
        columnHelper.accessor("hex", {
          header: "کد رنگ",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs text-gray-600">
              {info.getValue()}
            </span>
          ),
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: ({ row }) =>
            row.original.is_active ? (
              <Badge tone="green">فعال</Badge>
            ) : (
              <Badge tone="gray">غیرفعال</Badge>
            ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const color = row.original;
            return (
              <div className="flex items-center gap-1">
                {onEdit && (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={() => onEdit(color)}
                  />
                )}
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    onClick={() => onDelete(color.id)}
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
      loadingMessage="در حال دریافت لیست رنگ‌ها..."
      emptyMessage="رنگی یافت نشد."
    />
  );
}