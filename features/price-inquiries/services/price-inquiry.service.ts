// features/price-inquiries/services/price-inquiry.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type {
  AttachSupplierPayload,
  CreatePriceInquiryPayload,
  PriceHistoryEntry,
  PriceInquiryListResponse,
  PriceInquiryRequest,
  SaleProductDetail,
  SaleProductVariation,
  SaleProductsQueryParams,
  SaveQuotePayload,
  SupplyPriceInquiriesQueryParams,
} from "../types";

const SALES = `${ADMIN_API_PREFIX}/sales`;
const SUPPLY = `${ADMIN_API_PREFIX}/supply`;

export const priceInquiryService = {
  /** GET /admin/sales/products — variation-level sale card view. */
  async getSaleProducts(
    params?: SaleProductsQueryParams
  ): Promise<PaginatedResponse<SaleProductVariation>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<SaleProductVariation>
    >(`${SALES}/products`, { params });
    return data;
  },

  /** GET /admin/sales/products/{product} — product-level view with variations. */
  async getSaleProduct(productId: number): Promise<SaleProductDetail> {
    const { data } = await adminApiClient.get<{ data: SaleProductDetail }>(
      `${SALES}/products/${productId}`
    );
    return data.data;
  },

  /** GET /admin/sales/products/{variation}/price-history */
  async getPriceHistory(variationId: number): Promise<PriceHistoryEntry[]> {
    const { data } = await adminApiClient.get<{ data: PriceHistoryEntry[] }>(
      `${SALES}/products/${variationId}/price-history`
    );
    return data.data;
  },

  /** POST /admin/sales/price-inquiries — request a 24h price quote. */
  async createRequest(
    payload: CreatePriceInquiryPayload
  ): Promise<PriceInquiryRequest> {
    const { data } = await adminApiClient.post<{ data: PriceInquiryRequest }>(
      `${SALES}/price-inquiries`,
      payload
    );
    return data.data;
  },

  /** GET /admin/sales/price-inquiries/{request} */
  async getRequest(requestId: number): Promise<PriceInquiryRequest> {
    const { data } = await adminApiClient.get<{ data: PriceInquiryRequest }>(
      `${SALES}/price-inquiries/${requestId}`
    );
    return data.data;
  },

  /** GET /admin/supply/price-inquiries — supply queue. */
  async getSupplyQueue(
    params?: SupplyPriceInquiriesQueryParams
  ): Promise<PriceInquiryListResponse> {
    const { data } = await adminApiClient.get<PriceInquiryListResponse>(
      `${SUPPLY}/price-inquiries`,
      { params }
    );
    return data;
  },

  /** POST /admin/supply/price-inquiries/{request}/suppliers */
  async attachSupplier(
    requestId: number,
    payload: AttachSupplierPayload
  ): Promise<void> {
    await adminApiClient.post(
      `${SUPPLY}/price-inquiries/${requestId}/suppliers`,
      payload
    );
  },

  /** DELETE /admin/supply/price-inquiries/{request}/suppliers/{supplier} */
  async detachSupplier(requestId: number, supplierId: number): Promise<void> {
    await adminApiClient.delete(
      `${SUPPLY}/price-inquiries/${requestId}/suppliers/${supplierId}`
    );
  },

  /** PUT /admin/supply/price-inquiries/{request}/suppliers/{supplier} */
  async saveQuote(
    requestId: number,
    supplierId: number,
    payload: SaveQuotePayload
  ): Promise<void> {
    await adminApiClient.put(
      `${SUPPLY}/price-inquiries/${requestId}/suppliers/${supplierId}`,
      payload
    );
  },
};
