// features/sales-coupons/hooks/use-sales-coupons.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { salesCouponService } from "../services/sales-coupon.service";
import type {
  CreateSalesCouponPayload,
  SalesCouponQueryParams,
  UpdateSalesCouponPayload,
  UseSalesCouponPayload,
} from "../types";

export const SALES_COUPON_QUERY_KEYS =
  createResourceKeys<SalesCouponQueryParams>("sales-coupons");

export function useSalesCoupons(params?: SalesCouponQueryParams) {
  return useQuery({
    queryKey: SALES_COUPON_QUERY_KEYS.list(params),
    queryFn: () => salesCouponService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalesCoupon(id: number) {
  return useQuery({
    queryKey: SALES_COUPON_QUERY_KEYS.detail(id),
    queryFn: () => salesCouponService.getById(id),
    enabled: !!id,
  });
}

export function useSalesCouponMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: SALES_COUPON_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: ["coupon-budget-summary"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateSalesCouponPayload) =>
      salesCouponService.create(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateSalesCouponPayload;
    }) => salesCouponService.update(id, payload),
    onSuccess: invalidate,
  });

  const useCoupon = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UseSalesCouponPayload;
    }) => salesCouponService.use(id, payload),
    onSuccess: invalidate,
  });

  const returnCoupon = useMutation({
    mutationFn: (id: number) => salesCouponService.returnCoupon(id),
    onSuccess: invalidate,
  });

  return { create, update, useCoupon, returnCoupon };
}
