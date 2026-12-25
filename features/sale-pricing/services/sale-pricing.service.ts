// features/sale-pricing/services/sale-pricing.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type { Bundle } from "@/features/bundles/types/bundle.types";
import type {
  BundleSalePricing,
  SalePricingBundleQueryParams,
  SalePricingProductQueryParams,
  SalePricingProductRow,
  SalePricingStats,
  SalePricePreviewResponse,
  SaveSalePriceResponse,
  SimulateBundleRequest,
  SimulateBundleResponse,
} from "../types";

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const salePricingService = {
  /** GET /admin/sale-pricing/products — Products tab (inquiries + supply/sale prices). */
  async getProducts(
    params?: SalePricingProductQueryParams
  ): Promise<PaginatedResponse<SalePricingProductRow>> {
    const { data } = await adminApiClient.get<PaginatedResponse<SalePricingProductRow>>(
      `${ADMIN_API_PREFIX}/sale-pricing/products`,
      { params }
    );
    return data;
  },

  // sady: آمار وضعیت‌ها برای کارت‌های صفحه قیمت‌گذاری فروش
  async getStats(): Promise<SalePricingStats> {
    const { data } = await adminApiClient.get<SalePricingStats>(
      `${ADMIN_API_PREFIX}/sale-pricing/stats`
    );
    return unwrap<SalePricingStats>(data);
  },

  /** GET /admin/sale-pricing/bundles — Bundles tab. */
  async getBundles(
    params?: SalePricingBundleQueryParams
  ): Promise<PaginatedResponse<Bundle>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Bundle>>(
      `${ADMIN_API_PREFIX}/sale-pricing/bundles`,
      { params }
    );
    return data;
  },

  /** GET /admin/sale-pricing/bundles/{bundle} — bundle sale-pricing page. */
  async getBundle(id: number): Promise<BundleSalePricing> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/sale-pricing/bundles/${id}`
    );
    const record = data as Record<string, unknown>;
    if (record.bundle !== undefined) return record.bundle as BundleSalePricing;
    if (record.data !== undefined) return record.data as BundleSalePricing;
    return data as BundleSalePricing;
  },

  /** POST /admin/sale-pricing/bundles/{bundle}/simulate — configured price. */
  async simulateBundle(
    bundleId: number,
    payload: SimulateBundleRequest
  ): Promise<SimulateBundleResponse> {
    const { data } = await adminApiClient.post<SimulateBundleResponse>(
      `${ADMIN_API_PREFIX}/sale-pricing/bundles/${bundleId}/simulate`,
      payload
    );
    return unwrap<SimulateBundleResponse>(data);
  },

  /** POST /admin/inquiries/{inquiry}/sale-price/preview — live preview, no write. */
  async previewSalePrice(
    inquiryId: number,
    priceRial: number
  ): Promise<SalePricePreviewResponse> {
    const { data } = await adminApiClient.post<SalePricePreviewResponse>(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/sale-price/preview`,
      { price_rial: priceRial }
    );
    return unwrap<SalePricePreviewResponse>(data);
  },

  /** PUT /admin/inquiries/{inquiry}/sale-price — save sale price. */
  async saveSalePrice(
    inquiryId: number,
    priceRial: number
  ): Promise<SaveSalePriceResponse> {
    const { data } = await adminApiClient.put<SaveSalePriceResponse>(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/sale-price`,
      { price_rial: priceRial }
    );
    return unwrap<SaveSalePriceResponse>(data);
  },
};
