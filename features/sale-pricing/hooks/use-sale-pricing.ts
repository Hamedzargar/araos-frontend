// features/sale-pricing/hooks/use-sale-pricing.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { DataTableQueryParams } from "@/features/data-table/types";
import { BUNDLE_QUERY_KEYS } from "@/features/bundles/hooks/use-bundles";
import { INQUIRY_QUERY_KEYS } from "@/features/inquiries/hooks/use-inquiries";
import { salePricingService } from "../services/sale-pricing.service";
import type { SalePricingProductQueryParams } from "../types";

export const SALE_PRICING_QUERY_KEYS = {
  all: ["sale-pricing"] as const,
  products: (params?: SalePricingProductQueryParams) =>
    ["sale-pricing", "products", params ?? {}] as const,
  bundles: (params?: DataTableQueryParams) =>
    ["sale-pricing", "bundles", params ?? {}] as const,
  bundle: (id: number) => ["sale-pricing", "bundle", id] as const,
  preview: (inquiryId: number | null, priceToman: number | null) =>
    ["sale-pricing", "preview", inquiryId, priceToman] as const,
};

export function useSalePricingProducts(params?: SalePricingProductQueryParams) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.products(params),
    queryFn: () => salePricingService.getProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useSalePricingBundles(params?: DataTableQueryParams) {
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

/** Live preview (POST, no write). Disabled until a positive toman value exists. */
export function useSalePricePreview(
  inquiryId: number | null,
  priceToman: number | null,
  enabled = true
) {
  return useQuery({
    queryKey: SALE_PRICING_QUERY_KEYS.preview(inquiryId, priceToman),
    queryFn: () => salePricingService.previewSalePrice(inquiryId!, priceToman!),
    enabled: enabled && !!inquiryId && priceToman != null && priceToman > 0,
    placeholderData: keepPreviousData,
  });
}

export function useSaveSalePrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ inquiryId, priceToman }: { inquiryId: number; priceToman: number }) =>
      salePricingService.saveSalePrice(inquiryId, priceToman),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALE_PRICING_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: INQUIRY_QUERY_KEYS });
    },
  });
}
