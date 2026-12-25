"use client";

import { useState } from "react";
import { StatCard } from "@/components/ui/stat-card";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import {
  useSalePricingBundles,
  useSalePricingStats,
} from "../hooks/use-sale-pricing";
import { SalePricingBundlesTable } from "./sale-pricing-bundles-table";

// sady: فیلترهای وضعیت محصولات برای کارت‌های بالای جدول
type BundleStatusFilter = "all" | "active" | "inactive" | "review";

/** Bundles tab — supply/sale price and margin per bundle. */
export function BundlesTab() {
  const [statusFilter, setStatusFilter] = useState<BundleStatusFilter>("all");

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

  const { data: stats } = useSalePricingStats();

  const { data, isLoading } = useSalePricingBundles({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    ...(statusFilter === "active" ? { status: "active" as const } : {}),
    ...(statusFilter === "inactive" ? { status: "inactive" as const } : {}),
    ...(statusFilter === "review" ? { need_sale_review: true } : {}),
  });

  const handleStatusChange = (next: BundleStatusFilter) => {
    setStatusFilter(next);
    if (pagination.pageIndex !== 0) {
      handlePaginationChange({ ...pagination, pageIndex: 0 });
    }
  };

  return (
    <div className="space-y-4">
      {/* sady: کارت‌های وضعیت محصولات — کلیک روی هر کارت فیلتر را تغییر می‌دهد */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="کل"
          value={stats?.bundles.total ?? 0}
          tone="blue"
          onClick={() => handleStatusChange("all")}
          active={statusFilter === "all"}
        />
        <StatCard
          label="فعال"
          value={stats?.bundles.active ?? 0}
          tone="green"
          onClick={() => handleStatusChange("active")}
          active={statusFilter === "active"}
        />
        <StatCard
          label="غیرفعال"
          value={stats?.bundles.inactive ?? 0}
          tone="red"
          onClick={() => handleStatusChange("inactive")}
          active={statusFilter === "inactive"}
        />
        <StatCard
          label="نیاز به بازبینی قیمت فروش"
          value={stats?.bundles.need_review ?? 0}
          tone="amber"
          onClick={() => handleStatusChange("review")}
          active={statusFilter === "review"}
        />
      </div>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی محصول..."
        />
      </div>

      <SalePricingBundlesTable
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
