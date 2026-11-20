// features/operation-decisions/hooks/use-operation-decisions.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { DELIVERY_QUERY_KEYS } from "@/features/deliveries/hooks/use-deliveries";
import { PRE_INVOICE_QUERY_KEYS } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { PRODUCTION_BATCH_QUERY_KEYS } from "@/features/production-batches/hooks/use-production-batches";
import { PRODUCTION_MONITORING_QUERY_KEYS } from "@/features/production-monitoring/hooks/use-production-monitoring";
import { PRODUCTION_SLOT_QUERY_KEYS } from "@/features/production-slots/hooks/use-production-slots";
import { SUPPLY_ORDER_QUERY_KEYS } from "@/features/supply-orders/hooks/use-supply-orders";
import { operationDecisionService } from "../services/operation-decision.service";
import type {
  OperationDecisionQueryParams,
  StoreOperationDecisionPayload,
} from "../types";

export const OPERATION_DECISION_QUERY_KEYS =
  createResourceKeys<OperationDecisionQueryParams>("operation-decisions");

export function useOperationDecisions(params?: OperationDecisionQueryParams) {
  return useQuery({
    queryKey: OPERATION_DECISION_QUERY_KEYS.list(params),
    queryFn: () => operationDecisionService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useSystematicSuppliers(
  productId: number | null | undefined,
  enabled = true
) {
  return useQuery({
    queryKey: ["systematic-suppliers", productId],
    queryFn: () => operationDecisionService.getSystematicSuppliers(productId!),
    enabled: enabled && !!productId,
  });
}

export function useOperationDecisionMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: OPERATION_DECISION_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({ queryKey: SUPPLY_ORDER_QUERY_KEYS.all });
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_MONITORING_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({ queryKey: PRE_INVOICE_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: DELIVERY_QUERY_KEYS.all });
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_SLOT_QUERY_KEYS.all,
    });
  };

  const createForSupplyOrder = useMutation({
    mutationFn: ({
      supplyOrderId,
      payload,
    }: {
      supplyOrderId: number;
      payload: StoreOperationDecisionPayload;
    }) =>
      operationDecisionService.createForSupplyOrder(supplyOrderId, payload),
    onSuccess: invalidate,
  });

  const createForBatch = useMutation({
    mutationFn: ({
      batchId,
      payload,
    }: {
      batchId: number;
      payload: StoreOperationDecisionPayload;
    }) => operationDecisionService.createForBatch(batchId, payload),
    onSuccess: invalidate,
  });

  return { createForSupplyOrder, createForBatch };
}
