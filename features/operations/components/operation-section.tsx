"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import Select from "react-select";
import {
  useDataTableParams,
  DataTableSearch,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useOperations, useOperationGroups, useOperationMutations } from "../hooks/use-operations";
import { OperationTable } from "./operation-table";
import type { OperationQueryParams } from "../types";
import { useState } from "react";

export function OperationSection() {
  const { deleteOperation: deleteMutation } = useOperationMutations();
  const { data: groupsData } = useOperationGroups();
  const [groupFilter, setGroupFilter] = useState<number | undefined>(undefined);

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

  const { data: opsData, isLoading } = useOperations({
    page,
    per_page: perPage,
    sort_by: sortBy as OperationQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    operation_group_id: groupFilter,
  });

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این عملیات اطمینان دارید؟")) {
      deleteMutation.mutate(id);
    }
  };

  const groupOptions = (groupsData ?? []).map((g) => ({
    value: g.id,
    label: g.name,
  }));

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="عملیات"
        description="مدیریت عملیات تولید و گروه‌بندی آن‌ها"
      >
        <Link
          href="/dashboard/operations/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <Plus className="h-4 w-4" />
          افزودن عملیات
        </Link>
        <Link
          href="/dashboard/operations/groups"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-800"
        >
          گروه‌ها و قیمت‌گذاری گروهی
        </Link>
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی عملیات..."
        />
        <div className="w-full sm:w-64">
          <Select
            instanceId="operation-group-filter"
            isClearable
            placeholder="فیلتر گروه..."
            noOptionsMessage={() => "گروهی یافت نشد"}
            options={groupOptions}
            value={groupOptions.find((o) => o.value === groupFilter) ?? null}
            onChange={(opt) => setGroupFilter(opt?.value)}
            classNames={{
              control: () =>
                "text-sm !bg-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-700 !rounded-lg",
              menu: () => "dark:!bg-zinc-800 border dark:!border-zinc-700 z-20",
              option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
                isSelected
                  ? "!bg-blue-600 !text-white"
                  : isFocused
                    ? "!bg-blue-50 dark:!bg-zinc-700 !text-gray-900 dark:!text-white"
                    : "!text-gray-900 dark:!text-white",
              singleValue: () => "dark:!text-white",
            }}
          />
        </div>
      </div>

      <OperationTable
        data={opsData?.data || []}
        totalRecords={opsData?.meta?.total || 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}