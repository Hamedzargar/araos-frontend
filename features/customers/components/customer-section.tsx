"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import {
  canManageCustomers,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCustomers } from "../hooks/use-customers";
import { CustomerTable } from "./customer-table";
import type { CustomerQueryParams } from "../types";

export function CustomerSection() {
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
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);

  const { data, isLoading } = useCustomers({
    page,
    per_page: perPage,
    sort_by: sortBy as CustomerQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
  });

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="همه مشتریان"
        description="فهرست یکپارچه مشتریان سازمان"
      >
        {canManage && (
          <Link
            href="/dashboard/crm/customers/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            ?????? ?????
          </Link>
        )}
      </PageHeader>

      <div className="border-b border-gray-200 pb-4">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی مشتریان..."
        />
      </div>

      <CustomerTable
        data={data?.data ?? []}
        totalRecords={data?.meta?.total ?? 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        isLoading={isLoading}
      />
    </div>
  );
}
