// features/bundle-categories/hooks/use-bundle-categories.ts
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { bundleCategoryService } from "../services/bundle-category.service";
import type { BundleCategoryQueryParams } from "../types";

export const BUNDLE_CATEGORY_QUERY_KEYS =
  createResourceKeys<BundleCategoryQueryParams>("bundle-categories");

const categoryHooks = createResourceHooks({
  keys: BUNDLE_CATEGORY_QUERY_KEYS,
  service: bundleCategoryService,
});

export function useBundleCategories(params?: BundleCategoryQueryParams) {
  return categoryHooks.useList(params);
}

export function useTrashedBundleCategories(
  params?: BundleCategoryQueryParams
) {
  return categoryHooks.useTrashedList(params);
}

export function useBundleCategory(id: number) {
  return categoryHooks.useDetail(id);
}

export function useBundleCategoryMutations() {
  const { create, update, remove, restore, forceDelete } =
    categoryHooks.useMutations();

  return {
    createCategory: create,
    updateCategory: update,
    deleteCategory: remove,
    restoreCategory: restore,
    forceDeleteCategory: forceDelete,
  };
}