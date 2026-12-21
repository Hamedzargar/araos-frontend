"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import {
  canViewApprovalRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useApprovalRequests } from "../hooks/use-approval-requests";
import { ApprovalRequestTable } from "./approval-request-table";
import {
  ApprovalRequestContext,
  ApprovalRequestStatus,
} from "../types/approval-request.types";

const STATUS_OPTIONS: { value: ApprovalRequestStatus | ""; label: string }[] = [
  { value: "", label: "همه وضعیت‌ها" },
  { value: "pending", label: "در انتظار" },
  { value: "approved", label: "تأیید شده" },
  { value: "rejected", label: "رد شده" },
];

const CONTEXT_OPTIONS: { value: ApprovalRequestContext | ""; label: string }[] = [
  { value: "", label: "همه زمینه‌ها" },
  { value: "supplier", label: "تأمین‌کننده" },
];

const selectClassName =
  "rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900";

export function ApprovalRequestsPage() {
  const { data: permissions } = usePermissions();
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

  const [status, setStatus] = useState<ApprovalRequestStatus | "">("");
  const [context, setContext] = useState<ApprovalRequestContext | "">("");

  const changeStatus = (value: ApprovalRequestStatus | "") => {
    setStatus(value);
    handlePaginationChange({ pageIndex: 0, pageSize: perPage });
  };

  const changeContext = (value: ApprovalRequestContext | "") => {
    setContext(value);
    handlePaginationChange({ pageIndex: 0, pageSize: perPage });
  };

  const { data, isLoading } = useApprovalRequests({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    status: status || undefined,
    context: context || undefined,
  });

  const rows = data?.data ?? [];
  const totalRecords = data?.meta?.total ?? rows.length;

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
        description="مدیریت درخواست‌های تأیید تأمین‌کنندگان"
      />

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch value={searchTerm} onChange={setSearchTerm} placeholder="جست‌وجو..." />
        <div className="flex shrink-0 items-center gap-2">
          <select
            value={context}
            onChange={(e) => changeContext(e.target.value as ApprovalRequestContext | "")}
            className={selectClassName}
          >
            {CONTEXT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => changeStatus(e.target.value as ApprovalRequestStatus | "")}
            className={selectClassName}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ApprovalRequestTable
        data={rows}
        totalRecords={totalRecords}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        isLoading={isLoading}
      />
    </div>
  );
}