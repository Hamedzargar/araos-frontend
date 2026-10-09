"use client";

import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { useSalePricingBundles } from "../hooks/use-sale-pricing";
import { SalePricingBundlesTable } from "./sale-pricing-bundles-table";

/** Bundles tab — supply/sale price and margin per bundle. */
export function BundlesTab() {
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

  const { data, isLoading } = useSalePricingBundles({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی باندل..."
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
