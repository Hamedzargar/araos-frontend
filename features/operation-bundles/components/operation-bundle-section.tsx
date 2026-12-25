"use client";

import { useMemo, useState } from "react";
import Select from "react-select";
import { DataTableSearch, useDataTableParams } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { FilterPills, type FilterPillOption } from "@/components/ui/filter-pills";
import { Select as UiSelect } from "@/components/ui/select";
import { useBundleCategories } from "@/features/bundle-categories/hooks/use-bundle-categories";
import { treeOptionLabel, treeToOptions } from "@/lib/tree-options";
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

type ArchiveFilter = "active" | "archived";

const ARCHIVE_FILTER_OPTIONS: readonly FilterPillOption<ArchiveFilter>[] = [
  { value: "active", label: "فعال" },
  { value: "archived", label: "بایگانی‌شده" },
];

/** Operation bundles listing — status/category/archive filters + search. */
export function OperationBundleSection() {
  const [status, setStatus] = useState<OperationBundleStatus | undefined>(undefined);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>("active");

  const { data: categoriesData } = useBundleCategories({ tree: true });
  const categoryOptions = useMemo(
    () => treeToOptions(categoriesData?.data ?? []),
    [categoriesData]
  );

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

  const { data, isLoading } = useOperationBundles({
    page,
    per_page: perPage,
    sort_by: sortBy,
    sort_dir: sortDir,
    search: searchQuery,
    status,
    bundle_category_id: categoryId,
    ...(archiveFilter === "archived" ? { archived: true } : {}),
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

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی محصول..."
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-56">
              <UiSelect
                instanceId="operation-bundle-category"
                isClearable
                placeholder="دسته‌بندی"
                options={categoryOptions}
                value={
                  categoryOptions.find((option) => option.value === categoryId) ??
                  null
                }
                onChange={(option) => {
                  setCategoryId(option ? Number(option.value) : undefined);
                  resetToFirstPage();
                }}
                formatOptionLabel={(option) => treeOptionLabel(option)}
              />
            </div>
            <div className="w-full sm:w-56">
              <Select
                instanceId="operation-bundle-status"
                isClearable
                placeholder="وضعیت"
                noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
                options={statusOptions}
                value={statusOptions.find((o) => o.value === status) ?? null}
                onChange={(opt) => {
                  setStatus(
                    (opt?.value as OperationBundleStatus | undefined) ?? undefined
                  );
                  resetToFirstPage();
                }}
                classNames={selectClasses}
              />
            </div>
            <FilterPills
              options={ARCHIVE_FILTER_OPTIONS}
              value={archiveFilter}
              onChange={(value) => {
                setArchiveFilter(value);
                resetToFirstPage();
              }}
            />
          </div>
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
