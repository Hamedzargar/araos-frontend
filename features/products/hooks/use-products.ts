// features/products/hooks/use-products.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResourceHooks,
  createResourceKeys,
} from "@/features/data-table";
import {
  BUNDLE_PRODUCT_OPTIONS_QUERY_KEYS,
  BUNDLE_QUERY_KEYS,
} from "@/features/bundles/hooks/use-bundles";
import { productService, SupplierInquiryPreferencePayload } from "../services/product.service";
import type { ProductQueryParams } from "../types/product.types";
import { useDepartmentQueryParams } from "@/features/department/hooks/use-department";

export const PRODUCT_QUERY_KEYS = createResourceKeys<ProductQueryParams>(
  "products"
);

const productHooks = createResourceHooks({
  keys: PRODUCT_QUERY_KEYS,
  service: productService,
});

export function useProducts(params?: ProductQueryParams, enabled = true) {
  const departmentParams = useDepartmentQueryParams();
  return productHooks.useList({ ...departmentParams, ...params }, enabled);
}

export function useProduct(id: number) {
  return productHooks.useDetail(id);
}

/** sady: گزینه‌های انبار دپو برای فرم کالا (endpoint سبک بدون دسترسی ماژول انبار). */
export function useDepotWarehouses(enabled = true) {
  return useQuery({
    queryKey: [...PRODUCT_QUERY_KEYS.all, "depot-warehouses"],
    queryFn: () => productService.getDepotWarehouses(),
    enabled,
  });
}

/** Bundles that use a product (for the archive confirmation modal). */
export function useProductBundleUsage(productId: number, enabled = true) {
  return useQuery({
    queryKey: [...PRODUCT_QUERY_KEYS.all, "bundle-usage", productId],
    queryFn: () => productService.getBundleUsage(productId),
    enabled: enabled && !!productId,
  });
}

export function useProductMutations() {
  const queryClient = useQueryClient();
  const { create, update, remove } = productHooks.useMutations();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
    // Archiving a product also archives every bundle that uses it.
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
    queryClient.invalidateQueries({
      queryKey: BUNDLE_PRODUCT_OPTIONS_QUERY_KEYS.all,
    });
  };

  const archive = useMutation({
    mutationFn: (id: number) => productService.archive(id),
    onSuccess: invalidateAll,
  });

  const unarchive = useMutation({
    mutationFn: (id: number) => productService.unarchive(id),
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

  const updateOwner = useMutation({
    mutationFn: ({ id, created_by }: { id: number; created_by: number }) =>
      productService.updateOwner(id, created_by),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(PRODUCT_QUERY_KEYS.detail(variables.id), data);
      invalidateAll();
    },
  });

  return {
    createProduct: create,
    updateProduct: update,
    deleteProduct: remove,
    archiveProduct: archive,
    unarchiveProduct: unarchive,
    setSupplierInquiryPreference,
    updateProductOwner: updateOwner,
  };
}