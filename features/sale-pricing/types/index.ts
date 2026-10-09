// features/sale-pricing/types/index.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { Bundle } from "@/features/bundles/types/bundle.types";

export type { PaginatedResponse };

/** Minimum acceptable profit margin (markup on cost). Below this is a warning. */
export const MIN_PROFIT_MARGIN = 30;

/** Dual-currency money value. Dollar is the calculation source; toman is derived. */
export interface MoneyValue {
  dollar: number | null;
  toman: number | null;
}

/** Minimal product reference returned inside sale-pricing rows. */
export interface SalePricingProductRef {
  id: number;
  name: string;
  display_name?: string | null;
  sku?: string | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
}

/** Row of the Products tab (one product inquiry + its supply/sale prices). */
export interface SalePricingProductRow {
  inquiry_id: number;
  product_id: number;
  product: SalePricingProductRef | null;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
  updated_at?: string | null;
  /** True when the supply price changed and the sale price needs re-review. */
  need_sale_review?: boolean;
  /** Number of bundles this product is used in. */
  bundles_count?: number;
}

export interface SalePricingProductQueryParams extends DataTableQueryParams {
  /** When true, only products that already have a sale price are returned. */
  priced_only?: boolean;
}

/** Product line inside the bundle sale-pricing page. */
export interface BundleSalePricingProduct {
  bom_item_id: number;
  product_id: number;
  /** Display name provided by the API (falls back to product.display_name). */
  name?: string | null;
  /** Inquiry backing this product — required to open the sale-price modal. */
  inquiry_id?: number;
  product: SalePricingProductRef | null;
  quantity: number;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
  /** Number of bundles this product is used in (shown in the modal). */
  bundles_count?: number;
  /** True for the services / extra-fees line. */
  is_service?: boolean;
}

/** Bundle sale-pricing detail (GET /admin/sale-pricing/bundles/{bundle}). */
export interface BundleSalePricing {
  id: number;
  name: string;
  slug?: string;
  bundle_type?: string | null;
  bundle_type_label?: string | null;
  is_active?: boolean;
  is_archived?: boolean;
  /** Computed by the backend (see Bundle.is_sellable). */
  is_sellable?: boolean;
  /** Identity card (BundleResource fields; may be omitted by the detail endpoint). */
  featured_image?: string | null;
  site_description?: string | null;
  sale_description?: string | null;
  brief_description?: string | null;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
  /** Relative label from the API (e.g. "26 دقیقه پیش"). */
  price_computed_at?: string | null;
  updated_at?: string | null;
  /**
   * Operations extra-fee percentage applied to the items subtotal (e.g. 12 = 12%).
   * Null when unset.
   */
  extra_fees?: number | null;
  /** Fee portion of the customer price (null until a sale price exists). */
  extra_fees_amount?: number | null;
  products: BundleSalePricingProduct[];
}

/** Bundle pricing snapshot used by the preview's current/after comparison. */
export interface BundlePricingSnapshot {
  supply_price_dollar: number | null;
  sale_price_dollar: number | null;
  profit_margin: number | null;
  supply_price_toman: number | null;
  sale_price_toman: number | null;
}

export interface SalePricePreviewBundle {
  bundle_id: number;
  bundle_name: string;
  current: BundlePricingSnapshot;
  after: BundlePricingSnapshot;
}

/** POST /admin/inquiries/{inquiry}/sale-price/preview (no write). */
export interface SalePricePreviewResponse {
  inquiry_id: number;
  product_id: number;
  price_toman: number;
  price_dollar: number;
  bundles: SalePricePreviewBundle[];
}

/** PUT /admin/inquiries/{inquiry}/sale-price. */
export interface SaveSalePriceResponse {
  message?: string;
  inquiry: {
    id: number;
    product_id: number;
    sale_price_toman: number | null;
    sale_price_dollar: number | null;
    sale_price_set_at?: string | null;
  };
  bundles: Bundle[];
}
