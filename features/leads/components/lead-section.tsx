"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  canCreateLead,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useLeads, useLeadStats } from "../hooks/use-leads";
import { LeadTable } from "./lead-table";
import { LeadImportActions } from "./lead-import-actions";
import type { LeadQueryParams } from "../types";

export function LeadSection() {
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

  const { data, isLoading } = useLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
  });
  const { data: stats } = useLeadStats();
  const { data: permissions } = usePermissions();
  const canCreate = canCreateLead(permissions);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="کنترل مرکزی لیدها"
        description="مدیریت و پیگیری لیدهای ورودی در مراحل مختلف"
      >
        <LeadImportActions />
        {canCreate && (
          <Link
            href="/dashboard/marketing/leads/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            لید جدید
          </Link>
        )}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="لید" value={stats?.lead ?? 0} />
        <StatCard label="قیف ۱-۱" value={stats?.funnel_1_1 ?? 0} tone="blue" />
        <StatCard label="قیف ۲-۱" value={stats?.funnel_2_1 ?? 0} tone="blue" />
        <StatCard label="قیف ۲-۲" value={stats?.funnel_2_2 ?? 0} tone="blue" />
        <StatCard label="قیف ۳-۱" value={stats?.funnel_3_1 ?? 0} tone="amber" />
        <StatCard label="قیف ۳-۲" value={stats?.funnel_3_2 ?? 0} tone="amber" />
        <StatCard label="قیف ۴" value={stats?.funnel_4 ?? 0} tone="amber" />
        <StatCard label="قیف ۵" value={stats?.funnel_5 ?? 0} tone="amber" />
        <StatCard label="فاکتور شده" value={stats?.invoiced ?? 0} tone="green" />
        <StatCard label="استخر سرد" value={stats?.cold_pool ?? 0} tone="blue" />
        <StatCard label="استخر مرگ" value={stats?.death_pool ?? 0} tone="red" />
        <StatCard label="لغو شده" value={stats?.cancelled ?? 0} tone="red" />
      </div>

      <div className="border-b border-gray-200 pb-4">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی لیدها..."
        />
      </div>

      <LeadTable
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
