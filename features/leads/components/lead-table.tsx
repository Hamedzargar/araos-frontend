"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { RotateCcw } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { LinkButton } from "@/components/ui/link-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { sanitizeEmail } from "@/lib/utils";
import type { Lead } from "../types";
import { DiscrepancyReviewButton } from "./discrepancy-review-button";
import { LeadAssignmentControl } from "./lead-assignment-control";
import { LeadStageBadge, PendingAssignmentBadge } from "./lead-status-badge";

const columnHelper = createServerColumnHelper<Lead>();

interface LeadTableProps {
  data: Lead[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onRevive?: (lead: Lead) => void;
  // sady: اقدامات استخر سرد و مرگ
  onColdAction?: (lead: Lead) => void;
  onReturnToCold?: (lead: Lead) => void;
  isLoading?: boolean;
  // sady: نمایش/عدم نمایش کنترل انتخاب مسئول در ستون عملیات
  showAssignmentControl?: boolean;
}

export function LeadTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onRevive,
  onColdAction,
  onReturnToCold,
  isLoading = false,
  showAssignmentControl = true,
}: LeadTableProps) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        // sady: ستون مجزای شناسه لید به‌عنوان اولین ستون
        columnHelper.display({
          id: "lead_id",
          header: "شناسه لید",
          cell: ({ row }) => (
            <span className="font-medium text-gray-700">{row.original.id}</span>
          ),
        }),
        columnHelper.display({
          id: "lead",
          header: "شرکت/لید",
          cell: ({ row }) => (
            <div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/marketing/leads/${row.original.id}`}
                  className="font-medium text-main-600 hover:underline"
                >
                  {row.original.full_name ?? `لید #${row.original.id}`}
                </Link>
                {row.original.is_pending_assignment && (
                  <PendingAssignmentBadge />
                )}
                {row.original.information_discrepancy && (
                  <Badge
                    tone={
                      row.original.information_discrepancy_status === "confirmed"
                        ? "red"
                        : "amber"
                    }
                  >
                    {row.original.information_discrepancy_status === "confirmed"
                      ? "مغایرت تأیید شد"
                      : "مغایرت"}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {row.original.organization_name ?? "—"}
              </p>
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
          cell: ({ row }) => {
            // sady: در استخر خاموش فقط دکمه بازگشت به استخر سرد (یا بج غیرقابل بازگشت)
            if (onReturnToCold) {
              if (row.original.death_pool_permanent) {
                return <Badge tone="red">غیر قابل بازگشت</Badge>;
              }
              if (
                row.original.can_return_to_cold === false ||
                row.original.can_manage === false
              ) {
                return <span className="text-xs text-gray-400">—</span>;
              }
              return (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onReturnToCold(row.original)}
                >
                  بازگشت به استخر سرد
                </Button>
              );
            }
            return (
              <div className="flex flex-wrap items-center gap-1">
                <LinkButton
                  href={`/dashboard/marketing/leads/${row.original.id}`}
                  variant="primary"
                  size="sm"
                  className="min-w-24 px-6"
                >
                  جزییات
                </LinkButton>
                {row.original.can_review_discrepancy && (
                  <DiscrepancyReviewButton
                    lead={row.original}
                    className="min-w-24 px-6"
                  />
                )}
                {onColdAction && row.original.can_manage !== false && (
                  <ActionIcon
                    icon={RotateCcw}
                    label="بازگردانی لید سرد"
                    tone="green"
                    onClick={() => onColdAction(row.original)}
                  />
                )}
                {onRevive && (
                  <ActionIcon
                    icon={RotateCcw}
                    label="بازگرداندن به Funnel"
                    tone="green"
                    onClick={() => onRevive(row.original)}
                  />
                )}
                {(showAssignmentControl ||
                  row.original.is_pending_assignment) &&
                  (row.original.can_take || row.original.can_assign) && (
                    <LeadAssignmentControl lead={row.original} compact />
                  )}
              </div>
            );
          },
        }),
      ]),
    [onRevive, onColdAction, onReturnToCold, showAssignmentControl]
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
