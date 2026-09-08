// features/products/hooks/use-products.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createResourceHooks,
  createResourceKeys,
} from "@/features/data-table";
import { productService, SupplierInquiryPreferencePayload } from "../services/product.service";
import type { ProductQueryParams } from "../types/product.types";

export const PRODUCT_QUERY_KEYS = createResourceKeys<ProductQueryParams>(
  "products"
);

const productHooks = createResourceHooks({
  keys: PRODUCT_QUERY_KEYS,
  service: productService,
});

export function useProducts(params?: ProductQueryParams, enabled = true) {
  return productHooks.useList(params, enabled);
}

export function useProduct(id: number) {
  return productHooks.useDetail(id);
}

export function useProductMutations() {
  const queryClient = useQueryClient();
  const { create, update, remove, restore, forceDelete } =
    productHooks.useMutations();

  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });

  const archive = useMutation({
    mutationFn: (id: number) => productService.archive(id),
    onSuccess: invalidateAll,
  });

  const setSupplierInquiryPreference = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SupplierInquiryPreferencePayload;
    }) => productService.setSupplierInquiryPreference(id, payload),
    onSuccess: invalidateAll,
  });

  return {
    createProduct: create,
    updateProduct: update,
    deleteProduct: remove,
    restoreProduct: restore,
    forceDeleteProduct: forceDelete,
    archiveProduct: archive,
    setSupplierInquiryPreference,
  };
}