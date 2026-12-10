"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import type { InputRequest } from "../types";

const columnHelper = createServerColumnHelper<InputRequest>();

function statusBadge(status: string) {
  if (status === "approved") return <Badge tone="green">تایید شده</Badge>;
  if (status === "rejected") return <Badge tone="red">رد شده</Badge>;
  return <Badge tone="amber">در انتظار تایید</Badge>;
}

interface InputRequestTableProps {
  data: InputRequest[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onReview: (request: InputRequest) => void;
  isLoading?: boolean;
}

export function InputRequestTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onReview,
  isLoading = false,
}: InputRequestTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", {
          header: "نام",
          cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("company", {
          header: "شرکت",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "similar",
          header: "مشتریان مشابه",
          cell: ({ row }) => {
            const count = row.original.similar_customers?.length ?? 0;
            return (
              <Badge tone={count > 0 ? "amber" : "gray"}>{count}</Badge>
            );
          },
        }),
        columnHelper.display({
          id: "organizational_unit",
          header: "واحد سازمانی",
          cell: ({ row }) =>
            row.original.organizational_unit_label ??
            row.original.organizational_unit ??
            "—",
        }),
        columnHelper.display({
          id: "organizational_role",
          header: "سمت",
          cell: ({ row }) =>
            row.original.organizational_role_label ??
            row.original.organizational_role ??
            "—",
        }),
        columnHelper.display({
          id: "source",
          header: "کانال",
          cell: ({ row }) => row.original.input_source?.name ?? "—",
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => statusBadge(info.getValue()),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={Eye}
              label="بررسی"
              tone="blue"
              onClick={() => onReview(row.original)}
            />
          ),
        }),
      ]),
    [onReview]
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
      loadingMessage="در حال دریافت لیدها..."
      emptyMessage="لیدی یافت نشد."
    />
  );
}
