// features/product-categories/hooks/use-product-categories.ts
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { productCategoryService } from "../services/product-category.service";
import type { ProductCategoryQueryParams } from "../types";

export const PRODUCT_CATEGORY_QUERY_KEYS =
  createResourceKeys<ProductCategoryQueryParams>("product-categories");

const categoryHooks = createResourceHooks({
  keys: PRODUCT_CATEGORY_QUERY_KEYS,
  service: productCategoryService,
});

export function useProductCategories(params?: ProductCategoryQueryParams) {
  return categoryHooks.useList(params);
}

export function useTrashedProductCategories(
  params?: ProductCategoryQueryParams
) {
  return categoryHooks.useTrashedList(params);
}

export function useProductCategory(id: number) {
  return categoryHooks.useDetail(id);
}

export function useProductCategoryMutations() {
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
