// features/sale-pricing/hooks/use-sale-pricing.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { BUNDLE_QUERY_KEYS } from "@/features/bundles/hooks/use-bundles";
import { INQUIRY_QUERY_KEYS } from "@/features/inquiries/hooks/use-inquiries";
import { salePricingService } from "../services/sale-pricing.service";
import type {
  SalePricingBundleQueryParams,
  SalePricingProductQueryParams,
  SimulateBundleRequest,
} from "../types";

export const SALE_PRICING_QUERY_KEYS = {
  all: ["sale-pricing"] as const,
  products: (params?: SalePricingProductQueryParams) =>
    ["sale-pricing", "products", params ?? {}] as const,
  stats: ["sale-pricing", "stats"] as const,
  bundles: (params?: SalePricingBundleQueryParams) =>
    ["sale-pricing", "bundles", params ?? {}] as const,
  bundle: (id: number) => ["sale-pricing", "bundle", id] as const,
  simulate: (id: number, payload: SimulateBundleRequest) =>
    ["sale-pricing", "simulate", id, payload] as const,
  preview: (inquiryId: number | null, priceRial: number | null) =>
    ["sale-pricing", "preview", inquiryId, priceRial] as const,
};

export function useSalePricingProducts(params?: SalePricingProductQueryParams) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.products(params),
    queryFn: () => salePricingService.getProducts(params),
    placeholderData: keepPreviousData,
  });
}

// sady: آمار وضعیت‌ها برای کارت‌های صفحه قیمت‌گذاری فروش
export function useSalePricingStats() {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.stats,
    queryFn: () => salePricingService.getStats(),
  });
}

export function useSalePricingBundles(params?: SalePricingBundleQueryParams) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.bundles(params),
    queryFn: () => salePricingService.getBundles(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalePricingBundle(id: number) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.bundle(id),
    queryFn: () => salePricingService.getBundle(id),
    enabled: !!id,
  });
}

/** Simulate the configured bundle price for the selected options. */
export function useSimulateBundle(
  id: number,
  payload: SimulateBundleRequest,
  enabled = true
) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.simulate(id, payload),
    queryFn: () => salePricingService.simulateBundle(id, payload),
    enabled: enabled && !!id,
    placeholderData: keepPreviousData,
  });
}

/** Live preview (POST, no write). Disabled until a positive rial value exists. */
export function useSalePricePreview(
  inquiryId: number | null,
  priceRial: number | null,
  enabled = true
) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.preview(inquiryId, priceRial),
    queryFn: () => salePricingService.previewSalePrice(inquiryId!, priceRial!),
    enabled: enabled && !!inquiryId && priceRial != null && priceRial > 0,
    placeholderData: keepPreviousData,
  });
}

export function useSaveSalePrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ inquiryId, priceRial }: { inquiryId: number; priceRial: number }) =>
      salePricingService.saveSalePrice(inquiryId, priceRial),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALE_PRICING_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: INQUIRY_QUERY_KEYS });
    },
  });
}
