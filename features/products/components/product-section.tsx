"use client";

import { Plus, Archive, ArchiveRestore } from "lucide-react";
import Link from "next/link";
import { ProductTable } from "./product-table";
import { useProducts, useProductMutations } from "../hooks/use-products";
import {
  useDataTableParams,
  DataTableSearch,
  DataTableViewToggle,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import {
  canCreateProduct,
  canManageProductRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import type { Product, ProductQueryParams } from "../types/product.types";
import { formatApiError } from "@/lib/api-error";
import { toast } from "react-toastify";

export function ProductSection() {
  const {
    deleteProduct: deleteMutation,
    archiveProduct: archiveMutation,
  } = useProductMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canCreate = canCreateProduct(permissions);
  const canManageProduct = (product: Product) =>
    canManageProductRecord(permissions, product, admin?.id ?? null);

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

  // Products use the `archived` filter instead of the soft-delete trash.
  const isArchivedView = isTrash;

  const { data: productData, isLoading } = useProducts({
    page,
    per_page: perPage,
    sort_by: sortBy as ProductQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    archived: isArchivedView,
  });

  const handleArchive = (id: number) => {
    if (confirm("آیا از بایگانی این محصول اطمینان دارید؟")) {
      archiveMutation.mutate(id, {
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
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
        title={isArchivedView ? "محصولات بایگانی‌شده" : "مدیریت محصولات"}
        description="مشاهده، ویرایش و مدیریت کالاها — محصولات فقط داخل باندل فروخته می‌شوند"
      >
        {!isArchivedView && canCreate && (
          <Link
            href="/dashboard/products/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن محصول جدید
          </Link>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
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

      <div>
        <ProductTable
          data={productData?.data || []}
          totalRecords={productData?.meta?.total || 0}
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
          sorting={sorting}
          onSortingChange={handleSortingChange}
          isArchivedView={isArchivedView}
          canManageProduct={canManageProduct}
          onArchive={handleArchive}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}