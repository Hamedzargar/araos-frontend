// features/supply-order-finance/hooks/use-supply-order-finance.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { SUPPLY_ORDER_QUERY_KEYS } from "@/features/supply-orders/hooks/use-supply-orders";
import { supplyOrderFinanceService } from "../services/supply-order-finance.service";
import type {
  CreatePaymentOrdersPayload,
  LateReceiptPayload,
  PayPaymentOrderPayload,
  RejectPaymentRequestPayload,
  SupplyPaymentOrderQueryParams,
  SupplyPaymentRequestQueryParams,
} from "../types";

export const SUPPLY_PAYMENT_REQUEST_QUERY_KEYS =
  createResourceKeys<SupplyPaymentRequestQueryParams>(
    "supply-order-payment-requests"
  );

export const SUPPLY_PAYMENT_ORDER_QUERY_KEYS =
  createResourceKeys<SupplyPaymentOrderQueryParams>(
    "supply-order-payment-orders"
  );

export function useSupplyPaymentRequests(
  params?: SupplyPaymentRequestQueryParams
) {
  return useQuery({
    queryKey: SUPPLY_PAYMENT_REQUEST_QUERY_KEYS.list(params),
    queryFn: () => supplyOrderFinanceService.getRequests(params),
    placeholderData: keepPreviousData,
  });
}

export function useSupplyPaymentRequest(id: number) {
  return useQuery({
    queryKey: SUPPLY_PAYMENT_REQUEST_QUERY_KEYS.detail(id),
    queryFn: () => supplyOrderFinanceService.getRequest(id),
    enabled: !!id,
  });
}

export function useSupplyPaymentOrders(
  params?: SupplyPaymentOrderQueryParams
) {
  return useQuery({
    queryKey: SUPPLY_PAYMENT_ORDER_QUERY_KEYS.list(params),
    queryFn: () => supplyOrderFinanceService.getPaymentOrders(params),
    placeholderData: keepPreviousData,
  });
}

export function useSupplyPaymentOrder(id: number) {
  return useQuery({
    queryKey: SUPPLY_PAYMENT_ORDER_QUERY_KEYS.detail(id),
    queryFn: () => supplyOrderFinanceService.getPaymentOrder(id),
    enabled: !!id,
  });
}

export function useSupplyPaymentMismatchTypes(enabled = true) {
  return useQuery({
    queryKey: ["supply-payment-mismatch-types"],
    queryFn: () => supplyOrderFinanceService.getMismatchTypes(),
    enabled,
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({
      queryKey: SUPPLY_PAYMENT_REQUEST_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: SUPPLY_PAYMENT_ORDER_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({ queryKey: SUPPLY_ORDER_QUERY_KEYS.all });
  };
}

export function useSupplyPaymentRequestMutations() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidate();

  const createOrders = useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number;
      payload: CreatePaymentOrdersPayload;
    }) => supplyOrderFinanceService.createPaymentOrders(requestId, payload),
    onSuccess: invalidate,
  });

  const rejectRequest = useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number;
      payload: RejectPaymentRequestPayload;
    }) => supplyOrderFinanceService.rejectPaymentRequest(requestId, payload),
    onSuccess: (result, variables) => {
      if (result.payment_request) {
        queryClient.setQueryData(
          SUPPLY_PAYMENT_REQUEST_QUERY_KEYS.detail(variables.requestId),
          result.payment_request
        );
      }
      if (result.supply_order) {
        queryClient.setQueryData(
          SUPPLY_ORDER_QUERY_KEYS.detail(result.supply_order.id),
          result.supply_order
        );
      }
      invalidate();
    },
  });

  const lateReceipt = useMutation({
    mutationFn: ({
      orderId,
      requestId,
      payload,
    }: {
      orderId: number;
      requestId: number;
      payload: LateReceiptPayload;
    }) => supplyOrderFinanceService.updateLateReceipt(orderId, requestId, payload),
    onSuccess: invalidate,
  });

  return { createOrders, rejectRequest, lateReceipt };
}

export function usePaySupplyPaymentOrder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      paymentOrderId,
      payload,
    }: {
      paymentOrderId: number;
      payload: PayPaymentOrderPayload;
    }) => supplyOrderFinanceService.payPaymentOrder(paymentOrderId, payload),
    onSuccess: invalidate,
  });
}
