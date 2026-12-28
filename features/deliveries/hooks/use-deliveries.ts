// features/deliveries/hooks/use-deliveries.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { deliveryService } from "../services/delivery.service";
import type {
  DeliverOrderPayload,
  DeliveryQueryParams,
  SaveQualificationPayload,
} from "../types";

export const DELIVERY_QUERY_KEYS =
  createResourceKeys<DeliveryQueryParams>("deliveries");

export const QUALIFICATION_QUERY_KEYS = {
  detail: (invoiceId: number) =>
    ["delivery-qualification", invoiceId] as const,
  stats: ["delivery-qualification-stats"] as const,
};

export function useQualificationStats() {
  return useQuery({
    queryKey: QUALIFICATION_QUERY_KEYS.stats,
    queryFn: () => deliveryService.getQualificationStats(),
  });
}

export function useDeliveries(params?: DeliveryQueryParams) {
  return useQuery({
    queryKey: DELIVERY_QUERY_KEYS.list(params),
    queryFn: () => deliveryService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useDelivery(invoiceId: number) {
  return useQuery({
    queryKey: DELIVERY_QUERY_KEYS.detail(invoiceId),
    queryFn: () => deliveryService.getById(invoiceId),
    enabled: !!invoiceId,
  });
}

export function useDeliveryMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: DELIVERY_QUERY_KEYS.all });

  const deliver = useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: number;
      payload: DeliverOrderPayload;
    }) => deliveryService.deliver(invoiceId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: DELIVERY_QUERY_KEYS.detail(variables.invoiceId),
      });
      invalidate();
    },
  });

  return { deliver };
}

export function useOrderQualification(invoiceId: number, enabled = true) {
  return useQuery({
    queryKey: QUALIFICATION_QUERY_KEYS.detail(invoiceId),
    queryFn: () => deliveryService.getQualification(invoiceId),
    enabled: !!invoiceId && enabled,
  });
}

// sady: تاریخچه کامل لید برای مودال صفحه ارزیابی سفارش
export function useDeliveryLeadHistory(invoiceId: number, enabled = true) {
  return useQuery({
    queryKey: ["delivery-lead-history", invoiceId],
    queryFn: () => deliveryService.getLeadHistory(invoiceId),
    enabled: !!invoiceId && enabled,
  });
}

export function useSaveOrderQualification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: number;
      payload: SaveQualificationPayload;
    }) => deliveryService.saveQualification(invoiceId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: QUALIFICATION_QUERY_KEYS.detail(variables.invoiceId),
      });
      queryClient.invalidateQueries({ queryKey: QUALIFICATION_QUERY_KEYS.stats });
      queryClient.invalidateQueries({ queryKey: DELIVERY_QUERY_KEYS.all });
    },
  });
}
