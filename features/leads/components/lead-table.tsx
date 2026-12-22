"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Eye, RotateCcw } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { sanitizeEmail } from "@/lib/utils";
import type { Lead } from "../types";
import { LeadAssignmentControl } from "./lead-assignment-control";
import { LeadStageBadge } from "./lead-status-badge";

const columnHelper = createServerColumnHelper<Lead>();

interface LeadTableProps {
  data: Lead[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onRevive?: (lead: Lead) => void;
  isLoading?: boolean;
}

export function LeadTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onRevive,
  isLoading = false,
}: LeadTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "lead",
          header: "لید/شرکت",
          cell: ({ row }) => (
            <div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/marketing/leads/${row.original.id}`}
                  className="font-medium text-main-600 hover:underline"
                >
                  {row.original.full_name ?? `لید #${row.original.id}`}
                </Link>
                {row.original.information_discrepancy && (
                  <Badge tone="amber">مغایرت</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {row.original.organization_name ?? "—"}
              </p>
              {row.original.lead_code && (
                <p className="text-[10px] text-gray-400">
                  کد: {row.original.lead_code}
                </p>
              )}
            </div>
          ),
        }),
        columnHelper.accessor("stage", {
          header: "مرحله فعلی",
          cell: (info) => <LeadStageBadge stage={info.getValue()} />,
        }),
        columnHelper.display({
          id: "source",
          header: "کانال ورودی",
          cell: ({ row }) => row.original.input_source?.name ?? "—",
        }),
        columnHelper.display({
          id: "admin",
          header: "کارشناس",
          cell: ({ row }) =>
            row.original.admin?.full_name ||
            sanitizeEmail(row.original.admin?.email) ||
            "—",
        }),
        columnHelper.accessor("updated_at", {
          header: "آخرین تغییر",
          cell: (info) => info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "completion",
          header: "درصد کامل بودن",
          cell: ({ row }) => (
            <div className="w-28 space-y-1">
              <Progress value={row.original.completion_percent ?? 0} />
              <span className="text-xs text-gray-500">
                {row.original.completion_percent ?? 0}%
              </span>
            </div>
          ),
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <div className="flex flex-wrap items-center gap-1">
              <ActionIcon
                icon={Eye}
                label="مشاهده"
                tone="blue"
                href={`/dashboard/marketing/leads/${row.original.id}`}
              />
              <LeadAssignmentControl lead={row.original} compact />
              {onRevive && row.original.can_manage !== false && (
                <ActionIcon
                  icon={RotateCcw}
                  label="بازگرداندن به قیف"
                  tone="green"
                  onClick={() => onRevive(row.original)}
                />
              )}
            </div>
          ),
        }),
      ]),
    [onRevive]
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
