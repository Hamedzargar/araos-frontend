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
  // sady: فیلتر جداگانه لیدهای دارای مغایرت
  const [discrepancyFilter, setDiscrepancyFilter] = useState(false);
  // sady: فیلتر جداگانه لیدهای در انتظار تخصیص کارشناس
  const [pendingAssignmentFilter, setPendingAssignmentFilter] = useState(false);

  const { data, isLoading } = useLeads({
    page,
    per_page: perPage,
    sort_by: sortBy as LeadQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    stage: stageFilter ?? undefined,
    discrepancy: discrepancyFilter || undefined,
    pending_assignment: pendingAssignmentFilter || undefined,
  });
  const { data: stats } = useLeadStats();
  const { data: permissions } = usePermissions();
  const canCreate = canCreateLead(permissions);

  const toggleStage = (stage: string) => {
    setDiscrepancyFilter(false);
    setPendingAssignmentFilter(false);
    setStageFilter((prev) => (prev === stage ? null : stage));
    resetToFirstPage();
  };

  // sady: انتخاب/لغو فیلتر مغایرت (فیلتر مرحله را پاک می‌کند)
  const toggleDiscrepancy = () => {
    setStageFilter(null);
    setPendingAssignmentFilter(false);
    setDiscrepancyFilter((prev) => !prev);
    resetToFirstPage();
  };

  // sady: انتخاب/لغو فیلتر در انتظار تخصیص کارشناس (فیلترهای دیگر را پاک می‌کند)
  const togglePendingAssignment = () => {
    setStageFilter(null);
    setDiscrepancyFilter(false);
    setPendingAssignmentFilter((prev) => !prev);
    resetToFirstPage();
  };

  const clearFilter = () => {
    setStageFilter(null);
    setDiscrepancyFilter(false);
    setPendingAssignmentFilter(false);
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
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
          >
            <Plus className="h-4 w-4" />
            ثبت لید جدید
          </Link>
        )}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {/* sady: کارت همه بدون رنگ و کارت لید طوسی */}
        <StatCard
          label="همه"
          value={stats?.total ?? 0}
          onClick={clearFilter}
          active={
            stageFilter === null &&
            !discrepancyFilter &&
            !pendingAssignmentFilter
          }
        />
        <StatCard
          label="لید"
          value={stats?.lead ?? 0}
          tone="gray"
          onClick={() => toggleStage("lead")}
          active={stageFilter === "lead"}
        />
        {/* sady: کارت فیلتر لیدهای در انتظار تخصیص کارشناس */}
        <StatCard
          label="در انتظار تخصیص کارشناس"
          value={stats?.pending_assignment ?? 0}
          tone="amber"
          onClick={togglePendingAssignment}
          active={pendingAssignmentFilter}
        />
        <StatCard
          label="Funnel 1"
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
          label={<span dir="ltr">Funnel 3</span>}
          value={stats?.funnel_3 ?? 0}
          tone="amber"
          onClick={() => toggleStage("funnel_3")}
          active={stageFilter === "funnel_3"}
        />
        {/* sady: عنوان کارت‌های مراحل انتهایی فقط در فرانت تغییر کرد */}
        <StatCard
          label={<span dir="ltr">Funnel 4</span>}
          value={stats?.funnel_4 ?? 0}
          tone="blue"
          onClick={() => toggleStage("funnel_4")}
          active={stageFilter === "funnel_4"}
        />
        <StatCard
          label={<span dir="ltr">Funnel 5</span>}
          value={stats?.funnel_5 ?? 0}
          tone="sky"
          onClick={() => toggleStage("funnel_5")}
          active={stageFilter === "funnel_5"}
        />
        <StatCard
          label="تسویه شد"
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
          label="استخر خاموش"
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
        {/* sady: کارت مغایرت (زرد) با فیلتر لیدهای دارای مغایرت */}
        <StatCard
          label="مغایرت"
          value={stats?.discrepancy ?? 0}
          tone="amber"
          onClick={toggleDiscrepancy}
          active={discrepancyFilter}
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی لیدها..."
        />
        {(stageFilter || discrepancyFilter || pendingAssignmentFilter) && (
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
        showAssignmentControl={false}
      />
    </div>
  );
}
