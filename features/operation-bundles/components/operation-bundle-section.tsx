"use client";

import { useState } from "react";
import Select from "react-select";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useOperationBundles } from "../hooks/use-operation-bundles";
import {
  OperationBundleStatus,
  OPERATION_BUNDLE_STATUS_LABELS,
} from "../types";
import { OperationBundleTable } from "./operation-bundle-table";

const selectClasses = {
  control: () => "text-sm !bg-white !border-gray-300 !rounded-lg",
  menu: () => "!bg-white border !rounded-md z-20",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 !text-gray-900"
        : "!text-gray-900",
  singleValue: () => "!text-white",
};

/** Operation bundles listing — status filter + search. */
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
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data, isLoading } = useOperationBundles({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    status,
  });

  const statusOptions = (
    Object.entries(OPERATION_BUNDLE_STATUS_LABELS) as [
      OperationBundleStatus,
      string,
    ][]
  ).map(([value, label]) => ({ value, label }));

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="عملیات محصولات"
        description="زمان اسمبل، هزینه خدمات و توضیحات عملیات هر محصول"
      />

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی محصول..."
        />
        <div className="w-full sm:w-56">
          <Select
            instanceId="operation-bundle-status"
            isClearable
            placeholder="وضعیت"
            noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
            options={statusOptions}
            value={statusOptions.find((o) => o.value === status) ?? null}
            onChange={(opt) =>
              setStatus((opt?.value as OperationBundleStatus | undefined) ?? undefined)
            }
            classNames={selectClasses}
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
