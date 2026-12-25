"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useDataTableParams, DataTableSearch } from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { FilterPills, type FilterPillOption } from "@/components/ui/filter-pills";
import {
  canCreateBundle,
  canManageBundleRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { useBundles, useBundleMutations } from "../hooks/use-bundles";
import { BundleTable } from "./bundle-table";
import type { Bundle, BundleQueryParams } from "../types/bundle.types";
import { formatApiError } from "@/lib/api-error";

type ArchiveFilter = "active" | "archived";

const ARCHIVE_FILTER_OPTIONS: readonly FilterPillOption<ArchiveFilter>[] = [
  { value: "active", label: "فعال" },
  { value: "archived", label: "بایگانی‌شده" },
];

type SellableFilter = "all" | "sellable";

const SELLABLE_FILTER_OPTIONS: readonly FilterPillOption<SellableFilter>[] = [
  { value: "all", label: "همه" },
  { value: "sellable", label: "قابل فروش" },
];

export function BundleSection() {
  const {
    deleteBundle: deleteMutation,
    archiveBundle: archiveMutation,
  } = useBundleMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canCreate = canCreateBundle(permissions);
  const canManageBundle = (bundle: Bundle) =>
    canManageBundleRecord(permissions, bundle, admin?.id ?? null);
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>("active");
  const [sellableFilter, setSellableFilter] = useState<SellableFilter>("all");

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

  const { data: bundlesData, isLoading } = useBundles({
    page,
    per_page: perPage,
    sort_by: sortBy as BundleQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    ...(archiveFilter === "archived" ? { archived: true } : {}),
    ...(sellableFilter === "sellable" ? { in_stock_only: true } : {}),
  });

  const handleArchive = (id: number, archive: boolean) => {
    archiveMutation.mutate(
      { id, archive },
      {
        onSuccess: () =>
          toast.success(
            archive ? "محصول بایگانی شد" : "محصول از بایگانی خارج شد"
          ),
        onError: (e) => toast.error(formatApiError(e)),
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این محصول اطمینان دارید؟")) {
      deleteMutation.mutate(id, {
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="مدیریت محصولات"
        description="محصولات ترکیبی از کالاها با ساختار BOM هستند — ساختار درختی بسازید"
      >
        {canCreate && (
          <Link
            href="/dashboard/bundles/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن محصول
          </Link>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی محصولات..."
        />
        <div className="flex flex-wrap items-center gap-2">
          <FilterPills
            options={ARCHIVE_FILTER_OPTIONS}
            value={archiveFilter}
            onChange={(value) => {
              setArchiveFilter(value);
              resetToFirstPage();
            }}
          />
          <FilterPills
            options={SELLABLE_FILTER_OPTIONS}
            value={sellableFilter}
            onChange={(value) => {
              setSellableFilter(value);
              resetToFirstPage();
            }}
          />
        </div>
      </div>

      <BundleTable
        data={bundlesData?.data || []}
        totalRecords={bundlesData?.meta?.total || 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onArchive={handleArchive}
        onDelete={handleDelete}
        canManageBundle={canManageBundle}
        isLoading={isLoading}
      />
    </div>
  );
}
