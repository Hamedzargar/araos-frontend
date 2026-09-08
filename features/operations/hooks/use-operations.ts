// features/operations/hooks/use-operations.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import {
  operationService,
  operationGroupService,
  bulkUpdatePrice,
} from "../services/operation.service";
import type { OperationQueryParams } from "../types";
import {
  BulkPriceUpdatePayload,
  DeactivateGroupPayload,
} from "../types";
import { OperationGroupFormValues } from "../schemas/operation.schema";

export const OPERATION_QUERY_KEYS =
  createResourceKeys<OperationQueryParams>("operations");
export const OPERATION_GROUP_QUERY_KEYS = ["operation-groups"] as const;

const operationHooks = createResourceHooks({
  keys: OPERATION_QUERY_KEYS,
  service: operationService,
});

export function useOperations(params?: OperationQueryParams, enabled = true) {
  return operationHooks.useList(params, enabled);
}

export function useOperation(id: number) {
  return operationHooks.useDetail(id);
}

export function useOperationGroups() {
  return useQuery({
    queryKey: OPERATION_GROUP_QUERY_KEYS,
    queryFn: operationGroupService.getGroups,
  });
}

export function useOperationMutations() {
  const queryClient = useQueryClient();
  const { create, update, remove, restore, forceDelete } =
    operationHooks.useMutations();

  const invalidateGroups = () =>
    queryClient.invalidateQueries({ queryKey: OPERATION_GROUP_QUERY_KEYS });

  const createGroup = useMutation({
    mutationFn: (payload: OperationGroupFormValues) =>
      operationGroupService.createGroup(payload),
    onSuccess: () => {
      invalidateGroups();
      queryClient.invalidateQueries({ queryKey: OPERATION_QUERY_KEYS.all });
    },
  });

  const bulkPrice = useMutation({
    mutationFn: (payload: BulkPriceUpdatePayload) => bulkUpdatePrice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OPERATION_QUERY_KEYS.all });
    },
  });

  const deactivateGroup = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: DeactivateGroupPayload;
    }) => operationGroupService.deactivateGroup(id, payload),
    onSuccess: () => {
      invalidateGroups();
      queryClient.invalidateQueries({ queryKey: OPERATION_QUERY_KEYS.all });
    },
  });

  return {
    createOperation: create,
    updateOperation: update,
    deleteOperation: remove,
    restoreOperation: restore,
    forceDeleteOperation: forceDelete,
    createOperationGroup: createGroup,
    bulkUpdatePrice: bulkPrice,
    deactivateOperationGroup: deactivateGroup,
  };
}