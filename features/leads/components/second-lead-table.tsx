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
import type { Lead } from "../types";

const columnHelper = createServerColumnHelper<Lead>();

interface SecondLeadTableProps {
  data: Lead[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onReview: (lead: Lead) => void;
  isLoading?: boolean;
}

export function SecondLeadTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onReview,
  isLoading = false,
}: SecondLeadTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "name",
          header: "نام",
          cell: ({ row }) =>
            row.original.full_name ?? `لید #${row.original.id}`,
        }),
        columnHelper.display({
          id: "company",
          header: "شرکت",
          cell: ({ row }) => row.original.organization_name ?? "—",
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
          id: "organizational_position",
          header: "سمت",
          cell: ({ row }) =>
            row.original.organizational_position_label ??
            row.original.organizational_position ??
            "—",
        }),
        columnHelper.display({
          id: "source",
          header: "کانال",
          cell: ({ row }) => row.original.input_source?.name ?? "—",
        }),
        columnHelper.display({
          id: "status",
          header: "وضعیت",
          cell: () => <Badge tone="amber">در انتظار ارزیابی</Badge>,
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
      emptyMessage="لیدی در انتظار ارزیابی نیست."
    />
  );
}
