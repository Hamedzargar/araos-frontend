"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { ApprovalRequest } from "../types/approval-request.types";
import { ApprovalRequestStatusBadge } from "@/features/suppliers/components/approval-panel";

const columnHelper = createServerColumnHelper<ApprovalRequest>();

const CONTEXT_LABELS: Record<string, string> = {
  supplier: "تأمین‌کننده",
};

interface ApprovalRequestTableProps {
  data: ApprovalRequest[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  isLoading?: boolean;
}

export function ApprovalRequestTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  isLoading = false,
}: ApprovalRequestTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("request_code", {
          header: "کد درخواست",
          cell: (info) => (
            <Link
              href={`/dashboard/approval-requests/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
              dir="ltr"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("context", {
          header: "زمینه",
          cell: (info) => CONTEXT_LABELS[info.getValue()] ?? info.getValue(),
        }),
        columnHelper.accessor("department", {
          header: "دپارتمان",
          cell: (info) => info.getValue()?.name ?? "—",
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => <ApprovalRequestStatusBadge status={info.getValue()} />,
        }),
        columnHelper.accessor("created_at", {
          header: "تاریخ ایجاد",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.accessor("updated_at", {
          header: "آخرین بروزرسانی",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={Eye}
              label="مشاهده"
              tone="blue"
              href={`/dashboard/approval-requests/${row.original.id}`}
            />
          ),
        }),
      ]),
    []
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
      emptyMessage="درخواست تأییدی یافت نشد."
    />
  );
}