"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  useDataTableParams,
  DataTableSearch,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Modal } from "@/components/ui/modal";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  BUNDLE_CATEGORY_QUERY_KEYS,
  useBundleCategories,
  useBundleCategoryMutations,
} from "../hooks/use-bundle-categories";
import type { BundleCategoryFormValues } from "../schemas/bundle-category.schema";
import type { BundleCategory } from "../types";
import { BundleCategoryTable } from "./bundle-category-table";
import { BundleCategoryForm } from "./bundle-category-form";
import { formatApiError } from "@/lib/api-error";

export function BundleCategorySection() {
  const {
    createCategory,
    updateCategory,
    deleteCategory: deleteMutation,
  } = useBundleCategoryMutations();
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "bundles.settings.manage");
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BundleCategory | null>(null);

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
  } = useDataTableParams({ defaultSortBy: "id", defaultPageSize: 100 });

  const { data: categoryData, isLoading } = useBundleCategories({
    page,
    per_page: perPage,
    sort_by: sortBy as "id" | "name" | "created_at",
    sort_dir: sortDir,
    search: searchQuery,
    tree: true,
  });

  const rows = categoryData?.data || [];
  const totalRecords = categoryData?.meta?.total ?? rows.length;

  const flattenCategories = (categories: BundleCategory[]): BundleCategory[] =>
    categories.flatMap((c) => [c, ...flattenCategories(c.children ?? [])]);

  const parentOptions = flattenCategories(rows)
    .filter((r) => r.id !== editingCategory?.id)
    .map((r) => ({ value: r.id, label: r.name }));

  const closeModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
  };

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: BUNDLE_CATEGORY_QUERY_KEYS.all });
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (!canManage) return;
    if (confirm("آیا از حذف این دسته‌بندی اطمینان دارید؟")) {
      deleteMutation.mutate(id, {
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  const handleSubmit = (values: BundleCategoryFormValues) => {
    if (!canManage) return;
    if (editingCategory) {
      updateCategory.mutate(
        { id: editingCategory.id, payload: values },
        {
          onSuccess: () => {
            toast.success("دسته‌بندی با موفقیت بروزرسانی شد");
            refresh();
          },
          onError: (e) => toast.error(formatApiError(e)),
        }
      );
    } else {
      createCategory.mutate(values, {
        onSuccess: () => {
          toast.success("دسته‌بندی با موفقیت ایجاد شد");
          refresh();
        },
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="مدیریت دسته‌بندی باندل‌ها"
        description="سازماندهی دسته‌بندی‌های باندل"
      >
        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن دسته‌بندی
          </button>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="جست‌وجوی دسته‌بندی‌ها..."
        />
      </div>

      <BundleCategoryTable
        data={rows}
        totalRecords={totalRecords}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onEdit={
          canManage
            ? (category) => {
                setEditingCategory(category);
                setModalOpen(true);
              }
            : undefined
        }
        onDelete={canManage ? handleDelete : undefined}
        isLoading={isLoading}
      />

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={closeModal}
          title={editingCategory ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}
          description={editingCategory?.name}
        >
          <BundleCategoryForm
            initialData={editingCategory}
            parentOptions={parentOptions}
            onSubmit={handleSubmit}
            isLoading={createCategory.isPending || updateCategory.isPending}
          />
        </Modal>
      )}
    </div>
  );
}