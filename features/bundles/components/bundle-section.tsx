"use client";

import { useMemo, useState } from "react";
import { Plus, Archive, ArchiveRestore } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  useDataTableParams,
  DataTableSearch,
  DataTableViewToggle,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { useBundleCategories } from "@/features/bundle-categories/hooks/use-bundle-categories";
import {
  canCreateBundle,
  canManageBundleRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { treeOptionLabel, treeToOptions } from "@/lib/tree-options";
import { useBundles, useBundleMutations } from "../hooks/use-bundles";
import { BundleTable } from "./bundle-table";
import type { Bundle, BundleQueryParams } from "../types/bundle.types";
import { formatApiError, getApiErrorCode } from "@/lib/api-error";

const SELLABLE_FILTER_OPTIONS = [{ value: "sellable", label: "قابل فروش" }];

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
  const [sellableOnly, setSellableOnly] = useState(false);
  const [categoryId, setCategoryId] = useState<number | undefined>();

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
    isTrash,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    toggleTrash,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  const { data: bundlesData, isLoading } = useBundles({
    page,
    per_page: perPage,
    sort_by: sortBy as BundleQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    bundle_category_id: categoryId,
    ...(isTrash ? { archived: true } : {}),
    ...(sellableOnly ? { in_stock_only: true } : {}),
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
        onError: (e) => {
          if (getApiErrorCode(e) === "bundle_not_archived") {
            toast.error("ابتدا محصول را بایگانی کنید.");
            return;
          }
          toast.error(formatApiError(e));
        },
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

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی محصولات..."
          />
          <DataTableViewToggle
            isTrash={isTrash}
            onToggle={toggleTrash}
            activeLabel="نمایش محصولات فعال"
            inactiveLabel="نمایش بایگانی"
            activeIcon={ArchiveRestore}
            inactiveIcon={Archive}
            activeClassName="border-green-300 bg-green-50 text-green-700 hover:bg-green-100"
            inactiveClassName="border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Select
            instanceId="bundle-category-filter"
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
          <Select
            instanceId="bundle-sellable-filter"
            isClearable
            placeholder="وضعیت فروش"
            options={SELLABLE_FILTER_OPTIONS}
            value={
              sellableOnly
                ? SELLABLE_FILTER_OPTIONS.find(
                    (option) => option.value === "sellable"
                  ) ?? null
                : null
            }
            onChange={(option) => {
              setSellableOnly(option?.value === "sellable");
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
        isSuperAdmin={permissions?.is_super_admin ?? false}
        isArchivedView={isTrash}
        isLoading={isLoading}
      />
    </div>
  );
}
