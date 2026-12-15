"use client";

import { useMemo, type ReactNode } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Pencil, Trash2, Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable, buildSubRows } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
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
  /** When set, renders a "view profile" action linking to `${viewBasePath}/${id}`. */
  viewBasePath?: string;
  createOnly?: boolean;
  isNested?: boolean;
  onEdit?: (row: ReferenceRow) => void;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  /** Renders an extra "وضعیت" column (e.g. supplier approval status). */
  renderStatus?: (row: ReferenceRow) => ReactNode;
  /** When true, the row's edit/delete actions render disabled. */
  isActionDisabled?: (row: ReferenceRow) => boolean;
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
  viewBasePath,
  createOnly = false,
  isNested = false,
  onEdit,
  onDelete,
  isLoading = false,
  emptyMessage = "موردی یافت نشد.",
  renderStatus,
  isActionDisabled,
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
                  className="font-medium text-main-600 hover:underline"
                >
                  {info.getValue()}
                </button>
              );
            }
            if (createOnly) {
              return <span className="font-medium text-gray-900">{info.getValue()}</span>;
            }
            return (
              <Link
                href={`${editBasePath}/${row.id}/edit`}
                className="font-medium text-main-600 hover:underline"
              >
                {info.getValue()}
              </Link>
            );
          },
        }),
        ...fields
          .filter((f) => f.name !== "name" && !f.hidden)
          .map((f) =>
            columnHelper.accessor(f.name as keyof ReferenceRow, {
              header: f.label,
              cell: (info) => {
                const v = info.getValue() as string | number | null | undefined;
                return v == null || v === "" ? "—" : String(v);
              },
            })
          ),
        ...(renderStatus
          ? [
              columnHelper.display({
                id: "status",
                header: "وضعیت",
                cell: ({ row }) => renderStatus(row.original),
              }),
            ]
          : []),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => {
            const item = row.original;
            const disabled = isActionDisabled?.(item) ?? false;
            return (
              <div className="flex items-center gap-1">
                {viewBasePath && (
                  <ActionIcon
                    icon={Eye}
                    label="مشاهده پروفایل"
                    tone="gray"
                    href={`${viewBasePath}/${item.id}`}
                  />
                )}
                {onEdit ? (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    disabled={disabled}
                    onClick={() => onEdit(item)}
                  />
                ) : !createOnly ? (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    disabled={disabled}
                    href={`${editBasePath}/${item.id}/edit`}
                  />
                ) : null}
                {onDelete && (
                  <ActionIcon
                    icon={Trash2}
                    label="حذف"
                    tone="red"
                    disabled={disabled}
                    onClick={() => onDelete(item.id)}
                  />
                )}
              </div>
            );
          },
        }),
      ]),
    [createOnly, onDelete, onEdit, fields, editBasePath, viewBasePath, renderStatus, isActionDisabled]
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