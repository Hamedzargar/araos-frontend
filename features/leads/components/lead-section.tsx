"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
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
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const [stageFilter, setStageFilter] = useState<string | null>(null);

  const { data, isLoading } = useLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    stage: stageFilter ?? undefined,
  });
  const { data: stats } = useLeadStats();
  const { data: permissions } = usePermissions();
  const canCreate = canCreateLead(permissions);

  const toggleStage = (stage: string) => {
    setStageFilter((prev) => (prev === stage ? null : stage));
    resetToFirstPage();
  };

  const clearFilter = () => {
    setStageFilter(null);
    resetToFirstPage();
  };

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
        <StatCard
          label="لید"
          value={stats?.lead ?? 0}
          onClick={() => toggleStage("lead")}
          active={stageFilter === "lead"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 1-1</span>}
          value={stats?.funnel_1_1 ?? 0}
          tone="blue"
          onClick={() => toggleStage("funnel_1_1")}
          active={stageFilter === "funnel_1_1"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 2-1</span>}
          value={stats?.funnel_2_1 ?? 0}
          tone="blue"
          onClick={() => toggleStage("funnel_2_1")}
          active={stageFilter === "funnel_2_1"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 2-2</span>}
          value={stats?.funnel_2_2 ?? 0}
          tone="blue"
          onClick={() => toggleStage("funnel_2_2")}
          active={stageFilter === "funnel_2_2"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 3-1</span>}
          value={stats?.funnel_3_1 ?? 0}
          tone="amber"
          onClick={() => toggleStage("funnel_3_1")}
          active={stageFilter === "funnel_3_1"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 3-2</span>}
          value={stats?.funnel_3_2 ?? 0}
          tone="amber"
          onClick={() => toggleStage("funnel_3_2")}
          active={stageFilter === "funnel_3_2"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 4</span>}
          value={stats?.funnel_4 ?? 0}
          tone="amber"
          onClick={() => toggleStage("funnel_4")}
          active={stageFilter === "funnel_4"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 5</span>}
          value={stats?.funnel_5 ?? 0}
          tone="amber"
          onClick={() => toggleStage("funnel_5")}
          active={stageFilter === "funnel_5"}
        />
        <StatCard
          label="فاکتور شده"
          value={stats?.invoiced ?? 0}
          tone="green"
          onClick={() => toggleStage("invoiced")}
          active={stageFilter === "invoiced"}
        />
        <StatCard
          label="استخر سرد"
          value={stats?.cold_pool ?? 0}
          tone="blue"
          onClick={() => toggleStage("cold_pool")}
          active={stageFilter === "cold_pool"}
        />
        <StatCard
          label="استخر مرگ"
          value={stats?.death_pool ?? 0}
          tone="red"
          onClick={() => toggleStage("death_pool")}
          active={stageFilter === "death_pool"}
        />
        <StatCard
          label="لغو شده"
          value={stats?.cancelled ?? 0}
          tone="red"
          onClick={() => toggleStage("cancelled")}
          active={stageFilter === "cancelled"}
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی لیدها..."
        />
        {stageFilter && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilter}
          >
            پاک کردن فیلتر
          </Button>
        )}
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
