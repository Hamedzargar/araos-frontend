// features/supply-orders/hooks/use-supply-orders.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { supplyOrderService } from "../services/supply-order.service";
import type {
  ComponentApprovalPayload,
  CreateSupplyOrderPayload,
  DeliverSupplyOrderPayload,
  SettlementPayload,
  StageRejectPayload,
  StageUpdatePayload,
  SupplyOrderQueryParams,
  SupplyPaymentPayload,
  SupplyRequestPayload,
} from "../types";

export const SUPPLY_ORDER_QUERY_KEYS =
  createResourceKeys<SupplyOrderQueryParams>("supply-orders");

export function useSupplyOrders(params?: SupplyOrderQueryParams) {
  return useQuery({
    queryKey: SUPPLY_ORDER_QUERY_KEYS.list(params),
    queryFn: () => supplyOrderService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useSupplyOrder(id: number) {
  return useQuery({
    queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(id),
    queryFn: () => supplyOrderService.getById(id),
    enabled: !!id,
  });
}

export function useSupplyOrderMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: SUPPLY_ORDER_QUERY_KEYS.all });

  const create = useMutation({
    mutationFn: (payload: CreateSupplyOrderPayload) =>
      supplyOrderService.create(payload),
    onSuccess: invalidate,
  });

  const deliver = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload?: DeliverSupplyOrderPayload;
    }) => supplyOrderService.deliver(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const approveComponentDesign = useMutation({
    mutationFn: ({
      id,
      componentId,
      payload,
    }: {
      id: number;
      componentId: number;
      payload: ComponentApprovalPayload;
    }) => supplyOrderService.approveComponentDesign(id, componentId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
    },
  });

  const approveComponent = useMutation({
    mutationFn: ({
      id,
      componentId,
      payload,
    }: {
      id: number;
      componentId: number;
      payload: ComponentApprovalPayload;
    }) => supplyOrderService.approveComponent(id, componentId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
    },
  });

  const updateSettlement = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SettlementPayload }) =>
      supplyOrderService.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
    },
  });

  const updateStage = useMutation({
    mutationFn: ({
      id,
      stage,
      payload,
    }: {
      id: number;
      stage: string;
      payload: StageUpdatePayload;
    }) => supplyOrderService.updateStage(id, stage, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const accept = useMutation({
    mutationFn: (id: number) => supplyOrderService.accept(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(id),
      });
      invalidate();
    },
  });

  const createRequest = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SupplyRequestPayload;
    }) => supplyOrderService.createRequest(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const approveRequest = useMutation({
    mutationFn: ({ id, requestId }: { id: number; requestId: number }) =>
      supplyOrderService.approveRequest(id, requestId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const rejectRequest = useMutation({
    mutationFn: ({
      id,
      requestId,
      payload,
    }: {
      id: number;
      requestId: number;
      payload: StageRejectPayload;
    }) => supplyOrderService.rejectRequest(id, requestId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const addPayment = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SupplyPaymentPayload;
    }) => supplyOrderService.addPayment(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const rejectStage = useMutation({
    mutationFn: ({
      id,
      stage,
      payload,
    }: {
      id: number;
      stage: string;
      payload: StageRejectPayload;
    }) => supplyOrderService.rejectStage(id, stage, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  return {
    create,
    deliver,
    approveComponentDesign,
    approveComponent,
    updateSettlement,
    updateStage,
    accept,
    createRequest,
    approveRequest,
    rejectRequest,
    addPayment,
    rejectStage,
  };
}
