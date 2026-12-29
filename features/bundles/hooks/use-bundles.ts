// features/bundles/hooks/use-bundles.ts
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { bundleService } from "../services/bundle.service";
import type {
  BundleProductOptionQueryParams,
  BundleQueryParams,
} from "../types/bundle.types";
import { useDepartmentQueryParams } from "@/features/department/hooks/use-department";

export const BUNDLE_QUERY_KEYS = createResourceKeys<BundleQueryParams>(
  "bundles"
);

export const BUNDLE_PRODUCT_OPTIONS_QUERY_KEYS =
  createResourceKeys<BundleProductOptionQueryParams>("bundle-product-options");

const bundleHooks = createResourceHooks({
  keys: BUNDLE_QUERY_KEYS,
  service: bundleService,
});

export function useBundles(params?: BundleQueryParams) {
  const departmentParams = useDepartmentQueryParams();
  return bundleHooks.useList({ ...departmentParams, ...params });
}

/** sady: لود تدریجی محصولات فروشگاه (۶ تایی با اسکرول) */
export function useInfiniteBundles(params?: BundleQueryParams, enabled = true) {
  const departmentParams = useDepartmentQueryParams();
  const mergedParams = { ...departmentParams, ...params };
  return useInfiniteQuery({
    queryKey: [...BUNDLE_QUERY_KEYS.list(mergedParams), "infinite"],
    queryFn: ({ pageParam }) =>
      bundleService.getList({ ...mergedParams, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const meta = last.meta;
      if (!meta || meta.current_page >= meta.last_page) return undefined;
      return meta.current_page + 1;
    },
    enabled,
  });
}

/** Variation-only product picker for the BOM/branding selects. */
export function useBundleProductOptions(
  params?: BundleProductOptionQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: BUNDLE_PRODUCT_OPTIONS_QUERY_KEYS.list(params),
    queryFn: () => bundleService.getProductOptions(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useBundle(id: number) {
  return bundleHooks.useDetail(id);
}

// sady: دسته‌بندی/تگ/نشان‌های موجود روی محصولات برای فیلترهای فروشگاه
export function useBundleShopFilters() {
  return useQuery({
    queryKey: [...BUNDLE_QUERY_KEYS.all, "shop-filters"],
    queryFn: () => bundleService.getShopFilters(),
    staleTime: 60_000,
  });
}

export function useBundleMutations() {
  const queryClient = useQueryClient();
  const { create, update, remove } = bundleHooks.useMutations();

  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });

  const invalidateDetail = (id: number) =>
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.detail(id) });

  const recalculate = useMutation({
    mutationFn: (id: number) => bundleService.recalculate(id),
    onSuccess: (_, id) => {
      invalidateDetail(id);
      invalidateAll();
    },
  });

  const archive = useMutation({
    mutationFn: ({ id, archive }: { id: number; archive: boolean }) =>
      archive ? bundleService.archive(id) : bundleService.unarchive(id),
    onSuccess: (_, { id, archive }) => {
      invalidateDetail(id);
      invalidateAll();
      if (!archive) {
        // Unarchiving a bundle also unarchives the products/variations it uses.
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({
          queryKey: BUNDLE_PRODUCT_OPTIONS_QUERY_KEYS.all,
        });
      }
    },
  });

  const updateOwner = useMutation({
    mutationFn: ({ id, created_by }: { id: number; created_by: number }) =>
      bundleService.updateOwner(id, created_by),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(BUNDLE_QUERY_KEYS.detail(variables.id), data);
      invalidateDetail(variables.id);
      invalidateAll();
    },
  });

  return {
    createBundle: create,
    updateBundle: update,
    deleteBundle: remove,
    recalculateBundle: recalculate,
    archiveBundle: archive,
    updateBundleOwner: updateOwner,
  };
}