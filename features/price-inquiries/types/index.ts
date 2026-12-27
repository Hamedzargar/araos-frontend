// features/price-inquiries/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";

export type PriceInquiryStatus =
  | "pending"
  | "quoted"
  | "expired"
  | "cancelled";

export type PriceSource = "systematic" | "manual";

export type PriceStatus = "priced" | "unpriced" | "expired" | "requested";

export type PriceSort = "price_asc" | "price_desc" | "newest";

export interface PriceSummary {
  last_price?: number | null;
  lowest_price?: number | null;
}

export interface PriceInquiryActiveRequest {
  id: number;
  status: PriceInquiryStatus;
  quantity: number;
  description?: string | null;
  expiry?: string | null;
}

export interface SaleProductVariation {
  id: number;
  name: string;
  sku?: string | null;
  product_type?: string | null;
  product_type_label?: string | null;
  featured_image?: string | null;
  category?: { id: number; name: string } | null;
  color?: { id: number; name: string; hex?: string } | null;
  stock_quantity?: number | null;
  minimum_lead_time?: number | null;
  last_inquiry_at?: string | null;
  systematic_price?: number | null;
  systematic_price_ttl?: string | null;
  manual_price?: number | null;
  manual_price_ttl?: string | null;
  display_price?: number | null;
  display_price_source?: PriceSource | null;
  display_price_ttl?: string | null;
  display_price_expired?: boolean;
  price_summary?: PriceSummary | null;
  can_request_price: boolean;
  has_history: boolean;
  request_label?: "request" | "request_again" | null;
  active_price_inquiry?: PriceInquiryActiveRequest | null;
}

export interface SaleProductDimensions {
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  box_length?: number | null;
  box_width?: number | null;
  box_height?: number | null;
  has_fixed_size?: boolean;
  size_type?: string | null;
}

export interface SaleProductSpecs {
  material?: string | null;
  storage_info?: string | null;
  expiration_date?: string | null;
  needs_serial?: boolean;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  metadata?: Record<string, unknown> | null;
}

export interface SaleProductDetail {
  id: number;
  name: string;
  featured_image?: string | null;
  gallery?: { id: number; url: string }[];
  category?: { id: number; name: string } | null;
  brand?: { id: number; name: string } | null;
  short_description?: string | null;
  long_description?: string | null;
  dimensions?: SaleProductDimensions | null;
  specs?: SaleProductSpecs | null;
  variations: SaleProductVariation[];
}

export interface PriceHistoryEntry {
  price: number;
  supplier?: { id: number; name: string } | null;
  source: PriceSource;
  recorded_at: string;
  created_by?: { id: number; name: string } | null;
}

export interface PriceInquiryQuote {
  id?: number;
  supplier_id: number;
  supplier?: {
    id: number;
    name: string;
    assigned_admin?: { id: number; full_name: string } | null;
  } | null;
  price?: number | null;
  lead_time_days?: number | null;
  description?: string | null;
  expires_at?: string | null;
}

export interface PriceInquiryRequest {
  id: number;
  product_id: number;
  product?: {
    id: number;
    name: string;
    display_name?: string | null;
    sku?: string | null;
    product_type?: string | null;
    product_type_label?: string | null;
    category?: { id: number; name: string } | null;
    category_path?: string | null;
    featured_image?: string | null;
  } | null;
  status: PriceInquiryStatus;
  status_label?: string;
  quantity: number;
  description?: string | null;
  requester?: { id: number; name: string } | null;
  expires_at?: string | null;
  quotes?: PriceInquiryQuote[];
  /** True when the current admin can save a quote (officer with assigned supplier, not expired). */
  can_act?: boolean;
  /** Present on supply-queue rows; carries the real request id when `id` is the row id. */
  active_price_inquiry?: PriceInquiryActiveRequest | null;
  created_at?: string;
}

/**
 * Resolves the numeric price-inquiry request id from a row. Supply-queue rows
 * may expose the request under `active_price_inquiry`, so never pass a raw
 * `request.id` straight to the attach/detach/quote routes.
 */
export function resolvePriceInquiryId(
  request: PriceInquiryRequest | null | undefined
): number | null {
  const id = request?.id ?? request?.active_price_inquiry?.id;
  return typeof id === "number" && Number.isFinite(id) && id > 0 ? id : null;
}

export type PriceInquiryListResponse = PaginatedResponse<PriceInquiryRequest>;

export interface SaleProductsQueryParams extends DataTableQueryParams {
  search?: string;
  category_id?: number;
  price_status?: PriceStatus;
  price_min?: number;
  price_max?: number;
  sort?: PriceSort;
}

export interface SupplyPriceInquiriesQueryParams extends DataTableQueryParams {
  status?: PriceInquiryStatus;
  search?: string;
}

/** Funnel 3 bundle select (GET /admin/sales/bundles). */
export interface SaleBundleOption {
  id: number;
  name: string;
  bundle_type?: string | null;
  bundle_type_label?: string | null;
  is_sellable?: boolean;
  minimum_order_quantity?: number | null;
  moq?: {
    level_one?: number;
    level_two?: number;
    level_three?: number;
  } | null;
  featured_image?: string | null;
  featured_image_id?: number | null;
  // sady: فیلدهای کارت فروشگاه برای مودال انتخاب محصول
  price?: number | string | null;
  sale_description?: string | null;
  short_description?: string | null;
  site_description?: string | null;
  bundle_category?: { id: number; name: string } | null;
  tags?: Array<{ id: number; name: string }>;
  badges?: Array<{ id: number; name: string; color?: string | null }>;
}

export interface SaleBundlesQueryParams {
  search?: string;
  per_page?: number;
  // sady: صفحه‌بندی برای لود تدریجی
  page?: number;
}

/** Funnel 3 result listing (GET /admin/sales/price-inquiries). */
export interface SalePriceInquiriesQueryParams extends DataTableQueryParams {
  lead_id?: number;
  lead_item_id?: number;
  product_id?: number;
  status?: PriceInquiryStatus;
}

export interface CreatePriceInquiryPayload {
  product_id: number;
  quantity: number;
  description?: string | null;
}

export interface AttachSupplierPayload {
  supplier_id: number;
}

export interface SaveQuotePayload {
  price: number;
  lead_time_days: number;
  description?: string | null;
}
