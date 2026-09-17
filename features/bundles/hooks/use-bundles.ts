// features/bundles/hooks/use-bundles.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { bundleService } from "../services/bundle.service";
import type { BundleQueryParams } from "../types/bundle.types";
import { useDepartmentQueryParams } from "@/features/department/hooks/use-department";

export const BUNDLE_QUERY_KEYS = createResourceKeys<BundleQueryParams>(
  "bundles"
);

const bundleHooks = createResourceHooks({
  keys: BUNDLE_QUERY_KEYS,
  service: bundleService,
});

export function useBundles(params?: BundleQueryParams) {
  const departmentParams = useDepartmentQueryParams();
  return bundleHooks.useList({ ...departmentParams, ...params });
}

export function useBundle(id: number) {
  return bundleHooks.useDetail(id);
}

export function useBundleMutations() {
  const queryClient = useQueryClient();
  const { create, update, remove, restore, forceDelete } =
    bundleHooks.useMutations();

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
      bundleService.archive(id, archive),
    onSuccess: (_, { id }) => {
      invalidateDetail(id);
      invalidateAll();
    },
  });

  return {
    createBundle: create,
    updateBundle: update,
    deleteBundle: remove,
    restoreBundle: restore,
    forceDeleteBundle: forceDelete,
    recalculateBundle: recalculate,
    archiveBundle: archive,
  };
}