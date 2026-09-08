"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, buildSubRows } from "@/features/data-table";
import { ReferenceField } from "./reference-form";
import { ReferenceRow } from "../types";

const columnHelper = createServerColumnHelper<ReferenceRow>();

interface ReferenceTableProps {
  data: ReferenceRow[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  fields: ReferenceField[];
  editBasePath: string;
  createOnly?: boolean;
  isNested?: boolean;
  onEdit?: (row: ReferenceRow) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export function ReferenceTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  fields,
  editBasePath,
  createOnly = false,
  isNested = false,
  onEdit,
  onDelete,
  isLoading = false,
  emptyMessage = "موردی یافت نشد.",
}: ReferenceTableProps) {
  const nestedData = isNested ? buildSubRows(data) : data;
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "شناسه",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("name", {
          header: "نام",
          cell: (info) => {
            const row = info.row.original;
            if (onEdit) {
              return (
                <button
                  type="button"
                  onClick={() => onEdit(row)}
                  className="font-medium text-main-600 hover:underline dark:text-main-400"
                >
                  {info.getValue()}
                </button>
              );
            }
            if (createOnly) {
              return <span className="font-medium text-gray-900 dark:text-white">{info.getValue()}</span>;
            }
            return (
              <Link
                href={`${editBasePath}/${row.id}/edit`}
                className="font-medium text-main-600 hover:underline dark:text-main-400"
              >
                {info.getValue()}
              </Link>
            );
          },
        }),
        ...fields
          .filter((f) => f.name !== "name")
          .map((f) =>
            columnHelper.accessor(f.name as keyof ReferenceRow, {
              header: f.label,
              cell: (info) => {
                const v = info.getValue() as string | number | null | undefined;
                return v == null || v === "" ? "—" : String(v);
              },
            })
          ),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const item = row.original;
            return (
              <div className="flex items-center gap-3">
                {onEdit ? (
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                  >
                    ویرایش
                  </button>
                ) : !createOnly ? (
                  <Link
                    href={`${editBasePath}/${item.id}/edit`}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
                  >
                    ویرایش
                  </Link>
                ) : null}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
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
    [createOnly, onDelete, onEdit, fields, editBasePath]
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
      emptyMessage={emptyMessage}
    />
  );
}