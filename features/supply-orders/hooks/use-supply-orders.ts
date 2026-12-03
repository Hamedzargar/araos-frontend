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
  DecideIssuePayload,
  DelayPayload,
  DelayedReceiptPayload,
  DeliveryDatePayload,
  PaymentOrderRejectPayload,
  PaymentRequestPayload,
  PaymentRequestReceiptPayload,
  PaymentRequirementPayload,
  SettlementPayload,
  StageRejectPayload,
  StageUpdatePayload,
  SupplyOrderQueryParams,
  SupplyPaymentPayload,
  SupplyRequestPayload,
  WarehouseApprovePayload,
  WarehouseIncomingQueryParams,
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

/** Warehouse incoming queue (`GET /admin/warehouse/supply-orders`). */
export function useWarehouseIncomingSupplyOrders(
  params?: WarehouseIncomingQueryParams
) {
  return useQuery({
    queryKey: ["warehouse-incoming-supply-orders", params ?? {}],
    queryFn: () => supplyOrderService.getWarehouseIncoming(params),
    placeholderData: keepPreviousData,
  });
}

export function useSupplyOrderMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: SUPPLY_ORDER_QUERY_KEYS.all });
    // The warehouse incoming queue is a separate query key; refresh it too so
    // approvals/delivery-date changes are reflected without a manual reload.
    queryClient.invalidateQueries({
      queryKey: ["warehouse-incoming-supply-orders"],
    });
  };

  const create = useMutation({
    mutationFn: (payload: CreateSupplyOrderPayload) =>
      supplyOrderService.create(payload),
    onSuccess: invalidate,
  });

  const setDeliveryDate = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: DeliveryDatePayload;
    }) => supplyOrderService.setDeliveryDate(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const delay = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DelayPayload }) =>
      supplyOrderService.delay(id, payload),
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
      invalidate();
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
      invalidate();
    },
  });

  const updateSettlement = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SettlementPayload }) =>
      supplyOrderService.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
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

  const setPaymentRequirement = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: PaymentRequirementPayload;
    }) => supplyOrderService.setPaymentRequirement(id, payload),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
        data
      );
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const createPaymentRequest = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: PaymentRequestPayload;
    }) => supplyOrderService.createPaymentRequest(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const updatePaymentRequestReceipt = useMutation({
    mutationFn: ({
      id,
      requestId,
      payload,
    }: {
      id: number;
      requestId: number;
      payload: PaymentRequestReceiptPayload;
    }) => supplyOrderService.updatePaymentRequestReceipt(id, requestId, payload),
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

  const warehouseApprove = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: WarehouseApprovePayload;
    }) => supplyOrderService.warehouseApprove(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const decideIssue = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: DecideIssuePayload;
    }) => supplyOrderService.decideIssue(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const approvePaymentOrder = useMutation({
    mutationFn: ({
      id,
      paymentOrderId,
    }: {
      id: number;
      paymentOrderId: number;
    }) => supplyOrderService.approvePaymentOrder(id, paymentOrderId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const rejectPaymentOrder = useMutation({
    mutationFn: ({
      id,
      paymentOrderId,
      payload,
    }: {
      id: number;
      paymentOrderId: number;
      payload: PaymentOrderRejectPayload;
    }) => supplyOrderService.rejectPaymentOrder(id, paymentOrderId, payload),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
        data
      );
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const cancelSupplyOrder = useMutation({
    mutationFn: (id: number) => supplyOrderService.cancel(id),
    onSuccess: (data, id) => {
      queryClient.setQueryData(SUPPLY_ORDER_QUERY_KEYS.detail(id), data);
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(id),
      });
      invalidate();
    },
  });

  const createDelayedReceipt = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: DelayedReceiptPayload;
    }) => supplyOrderService.createDelayedReceipt(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: SUPPLY_ORDER_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  return {
    create,
    setDeliveryDate,
    delay,
    approveComponentDesign,
    approveComponent,
    updateSettlement,
    updateStage,
    accept,
    createRequest,
    setPaymentRequirement,
    createPaymentRequest,
    updatePaymentRequestReceipt,
    rejectRequest,
    addPayment,
    rejectStage,
    warehouseApprove,
    decideIssue,
    approvePaymentOrder,
    rejectPaymentOrder,
    cancelSupplyOrder,
    createDelayedReceipt,
  };
}
