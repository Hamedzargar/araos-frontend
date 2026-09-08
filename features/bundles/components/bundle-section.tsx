"use client";

import { Plus, Archive, ArchiveRestore } from "lucide-react";
import Link from "next/link";
import {
  useDataTableParams,
  DataTableSearch,
  DataTableViewToggle,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { useBundles, useBundleMutations } from "../hooks/use-bundles";
import { BundleTable } from "./bundle-table";
import type { BundleQueryParams } from "../types/bundle.types";

export function BundleSection() {
  const {
    deleteBundle: deleteMutation,
    archiveBundle: archiveMutation,
  } = useBundleMutations();

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    isTrash,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    toggleTrash,
  } = useDataTableParams({ defaultSortBy: "id" });

  // Bundles use the `archived` filter instead of the soft-delete trash.
  const isArchivedView = isTrash;

  const { data: bundlesData, isLoading } = useBundles({
    page,
    per_page: perPage,
    sort_by: sortBy as BundleQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    archived: isArchivedView,
  });

  const handleArchive = (id: number, archive: boolean) => {
    if (confirm(archive ? "آیا از بایگانی این باندل اطمینان دارید؟" : "آیا از بازگردانی این باندل اطمینان دارید؟")) {
      archiveMutation.mutate({ id, archive });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این باندل اطمینان دارید؟")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isArchivedView ? "باندل‌های بایگانی‌شده" : "مدیریت باندل‌ها"}
        description="باندل‌ها ترکیبی از محصولات با ساختار BOM هستند — ساختار درختی بسازید"
      >
        {!isArchivedView && (
          <Link
            href="/dashboard/bundles/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن باندل
          </Link>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی باندل‌ها..."
        />
        <DataTableViewToggle
          isTrash={isTrash}
          onToggle={toggleTrash}
          activeLabel="نمایش باندل‌های فعال"
          inactiveLabel="نمایش بایگانی"
          activeIcon={ArchiveRestore}
          inactiveIcon={Archive}
          activeClassName="border-green-300 bg-green-50 text-green-700 hover:bg-green-100 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400"
          inactiveClassName="border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400"
        />
      </div>

      <BundleTable
        data={bundlesData?.data || []}
        totalRecords={bundlesData?.meta?.total || 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        isArchivedView={isArchivedView}
        onArchive={handleArchive}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}