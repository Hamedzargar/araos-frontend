// features/supplier-accounting/hooks/use-supplier-accounting.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { supplierAccountingService } from "../services/supplier-accounting.service";
import type {
  ApplySupplierCreditPayload,
  SupplierAccountingDetailQueryParams,
  SupplierAccountingQueryParams,
} from "../types";

export const SUPPLIER_ACCOUNTING_QUERY_KEYS = {
  all: ["supplier-accounting"] as const,
  lists: () => [...SUPPLIER_ACCOUNTING_QUERY_KEYS.all, "list"] as const,
  list: (params?: SupplierAccountingQueryParams) =>
    [...SUPPLIER_ACCOUNTING_QUERY_KEYS.lists(), params ?? {}] as const,
  details: () => [...SUPPLIER_ACCOUNTING_QUERY_KEYS.all, "detail"] as const,
  detail: (
    supplierId: number,
    params?: SupplierAccountingDetailQueryParams
  ) =>
    [
      ...SUPPLIER_ACCOUNTING_QUERY_KEYS.details(),
      supplierId,
      params ?? {},
    ] as const,
  order: (supplierId: number, orderId: number) =>
    [...SUPPLIER_ACCOUNTING_QUERY_KEYS.all, "order", supplierId, orderId] as const,
  credits: (supplierId: number) =>
    [...SUPPLIER_ACCOUNTING_QUERY_KEYS.all, "credits", supplierId] as const,
};

export function useSupplierAccountingList(
  params?: SupplierAccountingQueryParams
) {
  return useQuery({
    queryKey: SUPPLIER_ACCOUNTING_QUERY_KEYS.list(params),
    queryFn: () => supplierAccountingService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useSupplierAccountingDetail(
  supplierId: number,
  params?: SupplierAccountingDetailQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: SUPPLIER_ACCOUNTING_QUERY_KEYS.detail(supplierId, params),
    queryFn: () => supplierAccountingService.getDetail(supplierId, params),
    enabled: !!supplierId && enabled,
    placeholderData: keepPreviousData,
  });
}

export function useSupplierAccountingOrder(
  supplierId: number,
  orderId: number | null,
  enabled = true
) {
  return useQuery({
    queryKey: SUPPLIER_ACCOUNTING_QUERY_KEYS.order(supplierId, orderId ?? 0),
    queryFn: () => supplierAccountingService.getOrder(supplierId, orderId ?? 0),
    enabled: !!supplierId && orderId != null && enabled,
  });
}

export function useSupplierCredits(supplierId: number) {
  return useQuery({
    queryKey: SUPPLIER_ACCOUNTING_QUERY_KEYS.credits(supplierId),
    queryFn: () => supplierAccountingService.getCredits(supplierId),
    enabled: !!supplierId,
  });
}

export function useApplySupplierCredit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      creditId,
      payload,
    }: {
      creditId: number;
      payload: ApplySupplierCreditPayload;
    }) => supplierAccountingService.applyCredit(creditId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SUPPLIER_ACCOUNTING_QUERY_KEYS.all,
      });
    },
  });
}
