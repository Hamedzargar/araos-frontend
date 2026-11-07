// features/finance-coupon-budgets/hooks/use-coupon-budgets.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { couponBudgetService } from "../services/coupon-budget.service";
import type {
  AssignCouponBudgetPayload,
  CouponBudgetQueryParams,
  CouponCustomerQueryParams,
  CouponLedgerQueryParams,
  CouponQuarter,
  CouponQuarterlyQueryParams,
  CouponYearlyQueryParams,
} from "../types";

export const COUPON_BUDGET_QUERY_KEYS =
  createResourceKeys<CouponBudgetQueryParams>("coupon-budgets");
export const COUPON_LEDGER_QUERY_KEYS =
  createResourceKeys<CouponLedgerQueryParams>("coupon-ledger");
export const COUPON_YEARLY_QUERY_KEYS =
  createResourceKeys<CouponYearlyQueryParams>("coupon-yearly");
export const COUPON_QUARTERLY_QUERY_KEYS =
  createResourceKeys<CouponQuarterlyQueryParams>("coupon-quarterly");
export const COUPON_CUSTOMERS_QUERY_KEYS =
  createResourceKeys<CouponCustomerQueryParams>("coupon-customers");

export function useCouponBudgetSummary(params?: {
  year?: number;
  quarter?: CouponQuarter;
}) {
  return useQuery({
    queryKey: ["coupon-budget-summary", params ?? {}],
    queryFn: () => couponBudgetService.getSummary(params),
  });
}

export function useCouponLedger(params?: CouponLedgerQueryParams) {
  return useQuery({
    queryKey: COUPON_LEDGER_QUERY_KEYS.list(params),
    queryFn: () => couponBudgetService.getLedger(params),
    placeholderData: keepPreviousData,
  });
}

export function useCouponYearly(params?: CouponYearlyQueryParams) {
  return useQuery({
    queryKey: COUPON_YEARLY_QUERY_KEYS.list(params),
    queryFn: () => couponBudgetService.getYearly(params),
  });
}

export function useCouponQuarterly(params?: CouponQuarterlyQueryParams) {
  return useQuery({
    queryKey: COUPON_QUARTERLY_QUERY_KEYS.list(params),
    queryFn: () => couponBudgetService.getQuarterly(params),
  });
}

export function useCouponCustomers(params?: CouponCustomerQueryParams) {
  return useQuery({
    queryKey: COUPON_CUSTOMERS_QUERY_KEYS.list(params),
    queryFn: () => couponBudgetService.getCustomers(params),
    placeholderData: keepPreviousData,
  });
}

export function useCouponBudgetMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["coupon-budget-summary"] });
    queryClient.invalidateQueries({
      queryKey: COUPON_BUDGET_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: COUPON_LEDGER_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: COUPON_YEARLY_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: COUPON_QUARTERLY_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: COUPON_CUSTOMERS_QUERY_KEYS.all,
    });
  };

  const assign = useMutation({
    mutationFn: (payload: AssignCouponBudgetPayload) =>
      couponBudgetService.assign(payload),
    onSuccess: invalidate,
  });

  const close = useMutation({
    mutationFn: (id: number) => couponBudgetService.close(id),
    onSuccess: invalidate,
  });

  return { assign, close };
}
