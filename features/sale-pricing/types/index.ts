// features/sale-pricing/types/index.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { Bundle } from "@/features/bundles/types/bundle.types";

export type { PaginatedResponse };

/** Minimum acceptable profit margin (markup on cost). Below this is a warning. */
export const MIN_PROFIT_MARGIN = 30;

/** Dual-currency money value. Dollar is the calculation source; rial is derived. */
export interface MoneyValue {
  dollar: number | null;
  rial: number | null;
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
  /** sady: فقط کالاهای بدون قیمت فروش. */
  unpriced_only?: boolean;
  /** sady: فقط کالاهایی که نیاز به بازبینی قیمت فروش دارند. */
  need_sale_review?: boolean;
}

// sady: فیلترهای تب محصولات (وضعیت فروش + بازبینی)
export interface SalePricingBundleQueryParams extends DataTableQueryParams {
  status?: "active" | "inactive";
  need_sale_review?: boolean;
}

// sady: آمار وضعیت‌ها برای کارت‌های بالای دو تب
export interface SalePricingStats {
  products: {
    total: number;
    priced: number;
    unpriced: number;
    need_review: number;
  };
  bundles: {
    total: number;
    active: number;
    inactive: number;
    need_review: number;
  };
}

export type SalePricingNodeType = "bom" | "branding" | "alternative";

/** A node of the bundle pricing breakdown (GET /sale-pricing/bundles/{id}). */
export interface SalePricingNode {
  /** Unique across all rows (`bom:{id}`, `branding:{id}`, `alternative:{bom_item_id}:{product_id}`). */
  key: string;
  type: SalePricingNodeType;
  id: number;
  parent_id?: number | null;
  /** For alternatives: the BOM item this option replaces. */
  bom_item_id?: number | null;
  product_id: number;
  inquiry_id?: number | null;
  name?: string | null;
  quantity: number;
  change_type?: "alternative" | "custom_design" | null;
  is_custom_design?: boolean;
  included_in_base_price?: boolean;
  optional?: boolean;
  badge?: string | null;
  bundles_count?: number;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
  price_delta?: MoneyValue | null;
}

/** Bundle sale-pricing detail (GET /admin/sale-pricing/bundles/{bundle}). */
export interface BundleSalePricing {
  id: number;
  name: string;
  slug?: string;
  bundle_type?: string | null;
  bundle_type_label?: string | null;
  is_archived?: boolean;
  /** Computed by the backend (see Bundle.is_sellable). */
  is_sellable?: boolean;
  /** Identity card (BundleResource fields; may be omitted by the detail endpoint). */
  featured_image?: string | null;
  description?: string | null;
  site_description?: string | null;
  sale_description?: string | null;
  brief_description?: string | null;
  /** Base price: default BOM products + custom_design, no optional brandings/alternatives. */
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  /** Bundle (supply-side) price snapshot. */
  bundle_price?: MoneyValue;
  profit_margin: number | null;
  /** Jalali datetime. */
  price_computed_at?: string | null;
  updated_at?: string | null;
  /**
   * Operations extra-fee percentage applied to the items subtotal (e.g. 12 = 12%).
   * Null when unset.
   */
  extra_fees?: number | null;
  /** Fee portion of the customer price (null until a sale price exists). */
  extra_fees_amount?: number | null;
  /** Base BOM rows only. */
  nodes?: SalePricingNode[];
  /** Optional add-ons (not part of the base price). */
  brandings?: SalePricingNode[];
  /** Replacement options for `change_type = alternative` BOM rows. */
  alternatives?: SalePricingNode[];
}

/** POST /admin/sale-pricing/bundles/{bundle}/simulate request. */
export interface SimulateBundleRequest {
  alternatives?: Array<{ bundle_bom_item_id: number; product_id: number }>;
  custom_design?: Array<{ bundle_bom_item_id: number; needed: boolean }>;
  branding?: Array<{ bundle_branding_id: number; needed: boolean }>;
}

export interface SimulateBundleLine {
  type: SalePricingNodeType;
  product_id: number;
  name: string;
  quantity: number;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  profit_margin: number | null;
}

/** POST /admin/sale-pricing/bundles/{bundle}/simulate response. */
export interface SimulateBundleResponse {
  supply_price: MoneyValue | null;
  sale_price: MoneyValue | null;
  bundle_price: MoneyValue | null;
  extra_fees: number;
  extra_fees_amount: MoneyValue | null;
  profit_margin: number | null;
  required_moq: number;
  missing_product_ids: number[];
  lines: SimulateBundleLine[];
}

/**
 * Bundle pricing snapshot used by the preview's current/after comparison.
 * The preview bypasses the completeness gate, so both values are never null.
 */
export interface BundlePricingSnapshot {
  profit_margin: number | null;
  /** Bundle total price (rial) before/after the proposed sale price. */
  bundle_price_rial: number | null;
}

export interface SalePricePreviewBundle {
  bundle_id: number;
  bundle_name: string;
  /** main | branding | alternative */
  role: "main" | "branding" | "alternative";
  /** BOM item id (main/alternative) or branding id. */
  usage_id: number;
  included_in_base_price: boolean;
  current: BundlePricingSnapshot;
  after: BundlePricingSnapshot;
}

/** POST /admin/inquiries/{inquiry}/sale-price/preview (no write). */
export interface SalePricePreviewResponse {
  inquiry_id: number;
  product_id: number;
  price_rial: number;
  price_dollar: number;
  bundles: SalePricePreviewBundle[];
}

/** PUT /admin/inquiries/{inquiry}/sale-price. */
export interface SaveSalePriceResponse {
  message?: string;
  inquiry: {
    id: number;
    product_id: number;
    sale_price_rial: number | null;
    sale_price_dollar: number | null;
    sale_price_set_at?: string | null;
  };
  bundles: Bundle[];
}
