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

export type SalePricingNodeType = "bom" | "branding" | "alternative";

/** A node of the bundle pricing breakdown (GET /sale-pricing/bundles/{id}). */
export interface SalePricingNode {
  type: SalePricingNodeType;
  id: number;
  parent_id?: number | null;
  product_id: number;
  inquiry_id?: number | null;
  name?: string | null;
  quantity: number;
  bundles_count?: number;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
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
  description?: string | null;
  site_description?: string | null;
  sale_description?: string | null;
  brief_description?: string | null;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  /** Bundle (supply-side) price snapshot. */
  bundle_price?: MoneyValue;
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
  /** Cost/branding/alternative rows. `alternative` rows are excluded from totals. */
  nodes?: SalePricingNode[];
}

/**
 * Bundle pricing snapshot used by the preview's current/after comparison.
 * The preview bypasses the completeness gate, so both values are never null.
 */
export interface BundlePricingSnapshot {
  profit_margin: number | null;
  /** Bundle total price (toman) before/after the proposed sale price. */
  bundle_price_toman: number | null;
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
