// features/price-inquiries/hooks/use-price-inquiries.ts
"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { priceInquiryService } from "../services/price-inquiry.service";
import type {
  AttachSupplierPayload,
  CreatePriceInquiryPayload,
  PriceInquiryRequest,
  SaleBundlesQueryParams,
  SalePriceInquiriesQueryParams,
  SaleProductsQueryParams,
  SaveQuotePayload,
  SupplyPriceInquiriesQueryParams,
} from "../types";

export const PRICE_INQUIRY_QUERY_KEYS = {
  all: ["price-inquiries"] as const,
  saleProducts: (params?: SaleProductsQueryParams) =>
    ["price-inquiries", "sale-products", params ?? {}] as const,
  saleProduct: (id: number) =>
    ["price-inquiries", "sale-product", id] as const,
  history: (id: number) => ["price-inquiries", "history", id] as const,
  request: (id: number) => ["price-inquiries", "request", id] as const,
  supplyQueueAll: ["price-inquiries", "supply-queue"] as const,
  supplyQueue: (params?: SupplyPriceInquiriesQueryParams) =>
    ["price-inquiries", "supply-queue", params ?? {}] as const,
  saleInquiries: (params?: SalePriceInquiriesQueryParams) =>
    ["price-inquiries", "sale-inquiries", params ?? {}] as const,
  saleBundles: (params?: SaleBundlesQueryParams) =>
    ["price-inquiries", "sale-bundles", params ?? {}] as const,
};

export function useSalePriceProducts(
  params?: SaleProductsQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.saleProducts(params),
    queryFn: () => priceInquiryService.getSaleProducts(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

// sady: لود تدریجی کالاهای فروش برای مودال انتخاب کالا/محصول
export function useInfiniteSalePriceProducts(
  params?: SaleProductsQueryParams,
  enabled = true
) {
  return useInfiniteQuery({
    queryKey: [...PRICE_INQUIRY_QUERY_KEYS.saleProducts(params), "infinite"],
    queryFn: ({ pageParam }) =>
      priceInquiryService.getSaleProducts({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const meta = last.meta;
      if (!meta || meta.current_page >= meta.last_page) return undefined;
      return meta.current_page + 1;
    },
    enabled,
  });
}

// sady: لود تدریجی محصولات (باندل‌ها) برای مودال انتخاب کالا/محصول
export function useInfiniteSaleBundles(
  params?: SaleBundlesQueryParams,
  enabled = true
) {
  return useInfiniteQuery({
    queryKey: [...PRICE_INQUIRY_QUERY_KEYS.saleBundles(params), "infinite"],
    queryFn: ({ pageParam }) =>
      priceInquiryService.getSaleBundles({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const meta = last.meta;
      if (!meta || meta.current_page >= meta.last_page) return undefined;
      return meta.current_page + 1;
    },
    enabled,
  });
}

export function useSalePriceProduct(productId: number) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.saleProduct(productId),
    queryFn: () => priceInquiryService.getSaleProduct(productId),
    enabled: !!productId,
  });
}

export function usePriceHistory(variationId: number) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.history(variationId),
    queryFn: () => priceInquiryService.getPriceHistory(variationId),
    enabled: !!variationId,
  });
}

export function usePriceInquiryRequest(requestId: number) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.request(requestId),
    queryFn: () => priceInquiryService.getRequest(requestId),
    enabled: !!requestId,
  });
}

export function useSupplyPriceInquiries(
  params?: SupplyPriceInquiriesQueryParams
) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.supplyQueue(params),
    queryFn: () => priceInquiryService.getSupplyQueue(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalePriceInquiries(params?: SalePriceInquiriesQueryParams) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.saleInquiries(params),
    queryFn: () => priceInquiryService.getSalePriceInquiries(params),
    placeholderData: keepPreviousData,
  });
}

export function useSaleBundles(params?: SaleBundlesQueryParams) {
  return useQuery({
    queryKey: PRICE_INQUIRY_QUERY_KEYS.saleBundles(params),
    queryFn: () => priceInquiryService.getSaleBundles(params),
    placeholderData: keepPreviousData,
  });
}

export function usePriceInquiryMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: PRICE_INQUIRY_QUERY_KEYS.all });

  const createRequest = useMutation({
    mutationFn: (payload: CreatePriceInquiryPayload) =>
      priceInquiryService.createRequest(payload),
    onSuccess: invalidate,
  });

  const attachSupplier = useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number;
      payload: AttachSupplierPayload;
    }) => priceInquiryService.attachSupplier(requestId, payload),
    onSuccess: (inquiry, variables) => {
      // The attach response already carries the placeholder quote — update the
      // detail cache directly so the empty pricing row renders without a refetch.
      if (inquiry?.quotes) {
        queryClient.setQueryData<PriceInquiryRequest>(
          PRICE_INQUIRY_QUERY_KEYS.request(variables.requestId),
          (prev) => (prev ? { ...prev, quotes: inquiry.quotes } : prev)
        );
      }
      queryClient.invalidateQueries({
        queryKey: PRICE_INQUIRY_QUERY_KEYS.supplyQueueAll,
      });
    },
  });

  const detachSupplier = useMutation({
    mutationFn: ({
      requestId,
      supplierId,
    }: {
      requestId: number;
      supplierId: number;
    }) => priceInquiryService.detachSupplier(requestId, supplierId),
    onSuccess: invalidate,
  });

  const saveQuote = useMutation({
    mutationFn: ({
      requestId,
      supplierId,
      payload,
    }: {
      requestId: number;
      supplierId: number;
      payload: SaveQuotePayload;
    }) => priceInquiryService.saveQuote(requestId, supplierId, payload),
    onSuccess: invalidate,
  });

  return { createRequest, attachSupplier, detachSupplier, saveQuote };
}
