"use client";

import { useMemo } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { CheckCheck, ExternalLink, Trash2 } from "lucide-react";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import { DataTable } from "@/features/data-table";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import {
  NotificationItem,
  NotificationSeverity,
  SEVERITY_LABELS,
  notificationMessage,
  severityIcon,
} from "../types";

const columnHelper = createServerColumnHelper<NotificationItem>();

const SEVERITY_TONE: Record<NotificationSeverity, "blue" | "amber" | "red"> = {
  info: "blue",
  warning: "amber",
  critical: "red",
};

function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface NotificationTableProps {
  data: NotificationItem[];
  totalRecords: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  onOpen?: (notification: NotificationItem) => void;
  onMarkRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  isLoading?: boolean;
}

export function NotificationTable({
  data,
  totalRecords,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  onOpen,
  onMarkRead,
  onDelete,
  isLoading = false,
}: NotificationTableProps) {
  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "severity",
        header: "نوع",
        cell: ({ row }) => {
          const severity = row.original.data?.severity ?? "info";
          const Icon = severityIcon(severity);
          return (
            <Badge tone={SEVERITY_TONE[severity]} className="gap-1">
              <Icon className="h-3.5 w-3.5" />
              {SEVERITY_LABELS[severity]}
            </Badge>
          );
        },
      }),
      columnHelper.display({
        id: "message",
        header: "اعلان",
        cell: ({ row }) => {
          const notification = row.original;
          const isUnread = !notification.read_at;
          const showBody = Boolean(notification.data?.title && notification.data?.body);
          return (
            <div className="max-w-md">
              <p className={isUnread ? "font-medium text-gray-900" : "text-gray-700"}>
                {notificationMessage(notification)}
              </p>
              {showBody && (
                <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                  {notification.data.body}
                </p>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: "status",
        header: "وضعیت",
        cell: ({ row }) =>
          row.original.read_at ? (
            <Badge tone="green">خوانده‌شده</Badge>
          ) : (
            <Badge tone="blue">جدید</Badge>
          ),
      }),
      columnHelper.display({
        id: "created_at",
        header: "تاریخ",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-gray-600">
            {formatDate(row.original.created_at)}
          </span>
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const notification = row.original;
          return (
            <div className="flex items-center gap-1">
              {notification.data?.action_url && (
                <ActionIcon
                  icon={ExternalLink}
                  label="مشاهده"
                  tone="blue"
                  onClick={() => onOpen?.(notification)}
                />
              )}
              {!notification.read_at && (
                <ActionIcon
                  icon={CheckCheck}
                  label="علامت‌گذاری به‌عنوان خوانده‌شده"
                  tone="green"
                  onClick={() => onMarkRead?.(notification.id)}
                />
              )}
              <ActionIcon
                icon={Trash2}
                label="حذف"
                tone="red"
                onClick={() => onDelete?.(notification.id)}
              />
            </div>
          );
        },
      }),
    ],
    [onOpen, onMarkRead, onDelete]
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
      loadingMessage="در حال دریافت اعلان‌ها..."
      emptyMessage="اعلانی یافت نشد."
    />
  );
}
