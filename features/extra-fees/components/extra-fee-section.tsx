"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import {
  useDataTableParams,
  DataTableSearch,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useExtraFees, useExtraFeeMutations } from "../hooks/use-extra-fees";
import { ExtraFeeTable } from "./extra-fee-table";
import type { ExtraFeeQueryParams } from "../types";

export function ExtraFeeSection() {
  const { deleteExtraFee: deleteMutation } = useExtraFeeMutations();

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

  const { data: feesData, isLoading } = useExtraFees({
    page,
    per_page: perPage,
    sort_by: sortBy as ExtraFeeQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
  });

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این هزینه اطمینان دارید؟")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="هزینه‌های اضافه"
        description="مدیریت هزینه‌های اضافه (مبلغ ثابت یا درصدی) قابل اتصال به باندل‌ها"
      >
        <Link
          href="/dashboard/extra-fees/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <Plus className="h-4 w-4" />
          افزودن هزینه
        </Link>
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی هزینه‌ها..."
        />
      </div>

      <ExtraFeeTable
        data={feesData?.data || []}
        totalRecords={feesData?.meta?.total || 0}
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