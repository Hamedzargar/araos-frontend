// features/finance/hooks/use-customer-debts.ts
"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { customerDebtService } from "../services/customer-debt.service";
import type { CustomerDebtQueryParams } from "../types";

export const CUSTOMER_DEBT_QUERY_KEYS =
  createResourceKeys<CustomerDebtQueryParams>("customer-debts");

export function useCustomerDebts(params?: CustomerDebtQueryParams) {
  return useQuery({
    queryKey: CUSTOMER_DEBT_QUERY_KEYS.list(params),
    queryFn: () => customerDebtService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useCustomerDebt(customerId: number) {
  return useQuery({
    queryKey: CUSTOMER_DEBT_QUERY_KEYS.detail(customerId),
    queryFn: () => customerDebtService.getById(customerId),
    enabled: !!customerId,
  });
}
