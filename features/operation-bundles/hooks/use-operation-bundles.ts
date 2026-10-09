// features/operation-bundles/hooks/use-operation-bundles.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { operationBundleService } from "../services/operation-bundle.service";
import type {
  OperationBundleQueryParams,
  UpdateOperationBundlePayload,
} from "../types";

export const OPERATION_BUNDLE_QUERY_KEYS = {
  all: ["operation-bundles"] as const,
  list: (params?: OperationBundleQueryParams) =>
    ["operation-bundles", "list", params ?? {}] as const,
  detail: (id: number) => ["operation-bundles", "detail", id] as const,
};

export function useOperationBundles(params?: OperationBundleQueryParams) {
  return useQuery({
    queryKey: OPERATION_BUNDLE_QUERY_KEYS.list(params),
    queryFn: () => operationBundleService.getList(params),
    placeholderData: keepPreviousData,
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
      queryClient.setQueryData(OPERATION_BUNDLE_QUERY_KEYS.detail(data.id), data);
      queryClient.invalidateQueries({
        queryKey: OPERATION_BUNDLE_QUERY_KEYS.all,
      });
    },
  });

  return { updateOperationBundle: update };
}
