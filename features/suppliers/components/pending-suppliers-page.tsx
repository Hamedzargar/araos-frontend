"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Eye, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ActionIcon } from "@/components/ui/action-icon";
import {
  DataTable,
  DataTableSearch,
  useDataTableParams,
} from "@/features/data-table";
import {
  createServerColumnHelper,
  useServerTable,
} from "@/features/data-table/lib/server-table";
import {
  canViewApprovalRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import type { Supplier } from "@/features/reference-data/types";
import { SupplierStatusBadge } from "./supplier-status-badge";

const columnHelper = createServerColumnHelper<Supplier>();

const NATURE_LABELS: Record<string, string> = {
  legal: "حقوقی",
  natural: "حقیقی",
};

export function PendingSuppliersPage() {
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();
  const canView = canViewApprovalRequests(permissions);

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id", defaultPageSize: 15 });

  const { data, isLoading } = useSuppliers({
    page,
    per_page: perPage,
    sort_by: sortBy as "id" | "name" | "created_at",
    sort_dir: sortDir,
    search: searchQuery,
    status: "pending_approval",
  });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", {
          header: "نام تأمین‌کننده",
          cell: (info) => (
            <Link
              href={`/dashboard/approval-requests/${info.row.original.id}`}
              className="font-medium text-main-600 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("nature", {
          header: "ماهیت",
          cell: (info) =>
            NATURE_LABELS[info.getValue() ?? ""] ?? info.getValue() ?? "—",
        }),
        columnHelper.display({
          id: "assigned_admin",
          header: "کارشناس تأمین",
          cell: ({ row }) => row.original.assigned_admin?.full_name ?? "—",
        }),
        columnHelper.display({
          id: "profile",
          header: "پروفایل",
          cell: ({ row }) => (
            <Badge tone={row.original.is_profile_completed ? "green" : "amber"}>
              {row.original.is_profile_completed ? "تکمیل شده" : "ناقص"}
            </Badge>
          ),
        }),
        columnHelper.accessor("status", {
          header: "وضعیت",
          cell: (info) => <SupplierStatusBadge status={info.getValue()} />,
        }),
        columnHelper.display({
          id: "actions",
          header: "عملیات",
          cell: ({ row }) => (
            <ActionIcon
              icon={Eye}
              label="مشاهده و بررسی"
              tone="blue"
              href={`/dashboard/approval-requests/${row.original.id}`}
            />
          ),
        }),
      ]),
    []
  );

  const table = useServerTable({
    data: data?.data ?? [],
    columns,
    totalRecords: data?.meta?.total ?? 0,
    pagination,
    sorting,
    onPaginationChange: handlePaginationChange,
    onSortingChange: handleSortingChange,
  });

  if (permissionsLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="w-full space-y-6">
        <PageHeader title="درخواست‌های تأیید" />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده درخواست‌های تأیید نیستید.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="درخواست‌های تأیید"
        description="تأمین‌کنندگان در انتظار تأیید"
      />

      <DataTableSearch
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="جست‌وجوی تأمین‌کننده..."
      />

      <DataTable
        table={table}
        isLoading={isLoading}
        loadingMessage="در حال دریافت درخواست‌های تأیید..."
        emptyMessage="تأمین‌کننده‌ای در انتظار تأیید یافت نشد."
      />
    </div>
  );
}
