// features/operation-bundles/hooks/use-operation-bundles.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { operationBundleService } from "../services/operation-bundle.service";
import type {
  OperationBundle,
  OperationBundleQueryParams,
  UpdateOperationBundlePayload,
} from "../types";

export const OPERATION_BUNDLE_QUERY_KEYS = {
  all: ["operation-bundles"] as const,
  list: (params?: OperationBundleQueryParams) =>
    ["operation-bundles", "list", params ?? {}] as const,
  detail: (id: number) => ["operation-bundles", "detail", id] as const,
  stats: ["operation-bundles", "stats"] as const,
};

export function useOperationBundles(params?: OperationBundleQueryParams) {
  return useQuery({
    queryKey: OPERATION_BUNDLE_QUERY_KEYS.list(params),
    queryFn: () => operationBundleService.getList(params),
    placeholderData: keepPreviousData,
  });
}

/** sady: آمار وضعیت‌ها برای کارت‌های صفحه عملیات محصولات. */
export function useOperationBundleStats() {
  return useQuery({
    queryKey: OPERATION_BUNDLE_QUERY_KEYS.stats,
    queryFn: () => operationBundleService.getStats(),
  });
}

export function useOperationBundle(id: number) {
  return useQuery({
    queryKey: OPERATION_BUNDLE_QUERY_KEYS.detail(id),
    queryFn: () => operationBundleService.getById(id),
    enabled: !!id,
  });
}

export function useOperationBundleMutations() {
  const queryClient = useQueryClient();

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateOperationBundlePayload;
    }) => operationBundleService.update(id, payload),
    onSuccess: (data) => {
      // The update response may only carry the editable operation fields; keep
      // the summary fields from the cached detail until the refetch lands.
      queryClient.setQueryData<OperationBundle>(
        OPERATION_BUNDLE_QUERY_KEYS.detail(data.id),
        (prev) => (prev ? { ...prev, ...data } : data)
      );
      queryClient.invalidateQueries({
        queryKey: OPERATION_BUNDLE_QUERY_KEYS.all,
      });
    },
  });

  return { updateOperationBundle: update };
}
