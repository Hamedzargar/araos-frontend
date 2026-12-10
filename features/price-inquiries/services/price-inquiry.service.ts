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
  SaleBundleOption,
  SaleBundlesQueryParams,
  SalePriceInquiriesQueryParams,
  SaleProductDetail,
  SaleProductVariation,
  SaleProductsQueryParams,
  SaveQuotePayload,
  SupplyPriceInquiriesQueryParams,
} from "../types";

const SALES = `${ADMIN_API_PREFIX}/sales`;
const SUPPLY = `${ADMIN_API_PREFIX}/supply`;

function withResolvedId(request: PriceInquiryRequest): PriceInquiryRequest {
  if (request.id == null && request.active_price_inquiry?.id != null) {
    return { ...request, id: request.active_price_inquiry.id };
  }
  return request;
}

/** Extracts `data.price_inquiry` (or `data.request`) from a mutation response. */
function extractPriceInquiry(payload: unknown): PriceInquiryRequest | null {
  const outer = payload as Record<string, unknown> | null | undefined;
  const body =
    outer && typeof outer === "object" && outer.data !== undefined
      ? (outer.data as Record<string, unknown>)
      : outer;
  const inquiry = body?.price_inquiry ?? body?.request;
  if (!inquiry || typeof inquiry !== "object") return null;
  return withResolvedId(inquiry as PriceInquiryRequest);
}

/**
 * Normalizes the request payload: unwraps `{ data }` / `{ request }` /
 * `{ price_inquiry }` envelopes and backfills `id` from `active_price_inquiry`
 * when the row only exposes the nested request.
 */
function normalizeRequest(payload: unknown): PriceInquiryRequest {
  const outer = payload as Record<string, unknown> | null | undefined;
  const inner =
    outer && typeof outer === "object" && outer.data !== undefined
      ? (outer.data as Record<string, unknown>)
      : outer;

  if (inner && typeof inner === "object") {
    if (inner.request !== undefined) {
      return withResolvedId(inner.request as PriceInquiryRequest);
    }
    if (inner.price_inquiry !== undefined) {
      return withResolvedId(inner.price_inquiry as PriceInquiryRequest);
    }
    return withResolvedId(inner as unknown as PriceInquiryRequest);
  }

  return inner as unknown as PriceInquiryRequest;
}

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
    const { data } = await adminApiClient.get<unknown>(
      `${SALES}/products/${productId}`
    );
    const record = data as Record<string, unknown>;
    const body =
      record?.data !== undefined
        ? (record.data as Record<string, unknown>)
        : record;
    const product = body?.product ?? body;
    return product as SaleProductDetail;
  },

  /** GET /admin/sales/products/{variation}/price-history */
  async getPriceHistory(variationId: number): Promise<PriceHistoryEntry[]> {
    const { data } = await adminApiClient.get<unknown>(
      `${SALES}/products/${variationId}/price-history`
    );
    const record = data as Record<string, unknown>;
    const body =
      record?.data !== undefined ? record.data : record;
    if (Array.isArray(body)) return body as PriceHistoryEntry[];
    if (body && typeof body === "object") {
      const list =
        (body as Record<string, unknown>).history ??
        (body as Record<string, unknown>).price_history;
      if (Array.isArray(list)) return list as PriceHistoryEntry[];
    }
    return [];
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
    const { data } = await adminApiClient.get<unknown>(
      `${SALES}/price-inquiries/${requestId}`
    );
    return normalizeRequest(data);
  },

  /** GET /admin/sales/price-inquiries?lead_id=&lead_item_id=&product_id=&status= */
  async getSalePriceInquiries(
    params?: SalePriceInquiriesQueryParams
  ): Promise<PriceInquiryListResponse> {
    const { data } = await adminApiClient.get<PriceInquiryListResponse>(
      `${SALES}/price-inquiries`,
      { params }
    );
    return data;
  },

  /** GET /admin/sales/bundles?search= — bundle select for the funnel 3-1 editor. */
  async getSaleBundles(
    params?: SaleBundlesQueryParams
  ): Promise<PaginatedResponse<SaleBundleOption>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<SaleBundleOption>
    >(`${SALES}/bundles`, { params });
    return data;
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

  /**
   * POST /admin/supply/price-inquiries/{request}/suppliers
   * Returns the updated `price_inquiry` (with the placeholder quote) so the
   * caller can render the new empty pricing row without a refetch.
   */
  async attachSupplier(
    requestId: number,
    payload: AttachSupplierPayload
  ): Promise<PriceInquiryRequest | null> {
    const { data } = await adminApiClient.post<unknown>(
      `${SUPPLY}/price-inquiries/${requestId}/suppliers`,
      payload
    );
    return extractPriceInquiry(data);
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
