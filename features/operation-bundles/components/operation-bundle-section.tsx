"use client";

import { useState } from "react";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  useOperationBundleStats,
  useOperationBundles,
} from "../hooks/use-operation-bundles";
import { OperationBundleStatus } from "../types";
import { OperationBundleTable } from "./operation-bundle-table";

/** Operation bundles listing — status cards + search. */
export function OperationBundleSection() {
  const [status, setStatus] = useState<OperationBundleStatus | undefined>(undefined);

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

  // sady: آمار وضعیت‌ها برای کارت‌های بالای صفحه
  const { data: stats } = useOperationBundleStats();

  const { data, isLoading } = useOperationBundles({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    status,
  });

  // sady: با تغییر کارت وضعیت صفحه به اول برمی‌گردد
  const handleStatusChange = (next: OperationBundleStatus | undefined) => {
    setStatus(next);
    resetToFirstPage();
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="عملیات محصولات"
        description="زمان اسمبل، هزینه خدمات و توضیحات عملیات هر محصول"
      />

      {/* sady: کارت‌های وضعیت به همان مدل کارت‌های صفحه لیدها */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="همه"
          value={stats?.total ?? 0}
          onClick={() => handleStatusChange(undefined)}
          active={status === undefined}
        />
        <StatCard
          label="در انتظار"
          value={stats?.pending ?? 0}
          tone="amber"
          onClick={() => handleStatusChange("pending")}
          active={status === "pending"}
        />
        <StatCard
          label="تکمیل شده"
          value={stats?.completed ?? 0}
          tone="green"
          onClick={() => handleStatusChange("completed")}
          active={status === "completed"}
        />
      </div>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی محصول..."
          />
        </div>
      </div>

      <OperationBundleTable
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
