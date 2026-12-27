// features/bundles/types/bundle.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export type { PaginatedResponse };

export interface MediaReference {
  id: number;
  url: string;
}

export type BundleType = "odm" | "oem";

export type BomCheckMode = "normal" | "mandatory";
export type BomChangeType = "alternative" | "custom_design" | null;

/** Resolved product reference inside a BOM item (enough for the tree/modal). */
export interface BomProduct {
  id: number;
  name: string;
  slug?: string | null;
  // sady: فیلدهای تکمیلی جزئیات کالا در BOM
  sku?: string | null;
  product_type?: string | null;
  product_type_label?: string | null;
  category?: { id: number; name: string; slug?: string; parent_id?: number | null } | null;
  category_path?: string | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  color?: { id: number; name: string; hex?: string | null } | null;
  brand?: { id: number; name: string } | null;
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  material?: string | null;
  short_description?: string | null;
  long_description?: string | null;
  is_brandable?: boolean;
  /** True when the variation has product-files; gates the `custom_design` option. */
  has_files?: boolean;
  featured_image?: string | null;
  featured_image_id?: number | null;
}

export interface BomAlternative {
  product_id: number;
  product?: BomProduct | null;
  quantity: number;
  /** Uom of the alternative product (read-only, from product). */
  uom?: string | null;
}

/** A node of the product tree stored in the bundle BOM pivot. */
export interface BomItem {
  /** Pivot id (present on server rows; absent on locally-added rows). */
  id?: number;
  product_id: number;
  product?: BomProduct | null;
  parent_id: number | null;
  quantity: number;
  /** Uom of the product (read-only, from product). */
  uom?: string | null;
  check_mode: BomCheckMode;
  is_changeable: boolean;
  change_type?: BomChangeType;
  alternatives?: BomAlternative[];
  children?: BomItem[];
}

export interface MoqLevels {
  level_one: number;
  level_two: number;
  level_three: number;
}

export interface BundleBranding {
  id?: number;
  product_id: number;
  product?: BomProduct | null;
  width?: number | null;
  height?: number | null;
  mockup_media_id?: number | null;
  mockup_url?: string | null;
  description?: string;
}

export interface PriceHistoryEntry {
  id?: number;
  price: number | string;
  currency?: string;
  reason?: string | null;
  created_at?: string;
}

// sady: ردیف‌های قیمت‌گذاری هر جزء BOM/برندینگ/جایگزین (خروجی BundleResource::nodes)
export interface BundlePricingNode {
  type: "bom" | "branding" | "alternative";
  id: number;
  parent_id?: number | null;
  product_id: number;
  name?: string | null;
  quantity: number;
  badge?: string | null;
  supply_price?: { dollar: number | null; rial: number | null };
  sale_price?: { dollar: number | null; rial: number | null };
  profit_margin?: number | null;
}

export interface Bundle {
  id: number;
  name: string;
  slug?: string;
  bundle_sepidar_code?: string | null;
  bundle_type?: BundleType | null;
  /** Human label for `bundle_type` (e.g. "OEM"). */
  bundle_type_label?: string | null;
  short_description?: string | null;
  long_description?: string | null;
  site_description?: string | null;
  sale_description?: string | null;
  is_archived?: boolean;
  /** Computed by the backend: true only when every BOM node + branding has a chosen supplier and sale price, margin ≥ 30%, and operations fees/time are set. */
  is_sellable?: boolean;
  minimum_order_quantity?: number | null;
  unit_packing_time_min?: number | null;
  price?: number | string;
  price_computed_at?: string | null;
  /** Sale-side pricing (dollar is the calculation source; rial is a snapshot). */
  supply_price_dollar?: number | null;
  /** Sale price in rial (snapshot of the last human-entered value). */
  sale_price?: number | string | null;
  sale_price_dollar?: number | null;
  /** Customer-facing bundle price in rial (includes operations extra fees). */
  bundle_price?: number | string | null;
  bundle_price_dollar?: number | null;
  /** Operations extra-fee percentage applied to the items subtotal (e.g. 12 = 12%). */
  extra_fees?: number | null;
  /** Markup on cost: (sale − supply) / supply × 100. Null when supply is 0/missing. */
  profit_margin?: number | null;
  /** Number of products in the bundle (sale-pricing listing). */
  products_count?: number;
  /** Chosen supplier lead time (max across default BOM lines). */
  lead_time_normal?: number | null;
  lead_time_vip?: number | null;
  /** True when a product's supply price changed and the bundle needs sale review. */
  need_sale_review?: boolean;
  bundle_category_id?: number | null;
  bundle_category?: {
    id: number;
    name: string;
    slug?: string;
    parent_id?: number | null;
  } | null;
  bundle_tags?: Array<{ id: number; name: string }>;
  bundle_badges?: Array<{ id: number; name: string }>;
  tags?: Array<{ id: number; name: string }>;
  // sady: نشان‌ها با رنگ/آیکون برای نمایش در کارت فروشگاه
  badges?: Array<{
    id: number;
    name: string;
    slug?: string;
    color?: string | null;
    icon?: string | null;
  }>;
  /** Fee portion of the customer price (null until a sale price exists). */
  extra_fees_amount?: number | null;
  // sady: breakdown قیمت هر جزء (شامل sale_price.rial برای نمایش در صفحه جزییات)
  nodes?: BundlePricingNode[];
  // BOM (product tree pivot)
  moq?: MoqLevels | null;
  bom?: BomItem[];
  // Branding
  brandings?: BundleBranding[];
  // Brief
  brief_gallery?: MediaReference[];
  brief_description?: string | null;
  featured_image_id?: number | null;
  featured_image?: string | null;
  gallery?: MediaReference[];
  price_history?: PriceHistoryEntry[];
  /** Creator admin id; used for `bundles.manage.own` ownership. */
  created_by?: number | null;
  creator?: { id: number; full_name: string } | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface BundleQueryParams extends DataTableQueryParams {
  bundle_category_id?: number;
  in_stock_only?: boolean;
  archived?: boolean;
  include_sub_bundles?: boolean;
  sort_by?: "id" | "name" | "price" | "created_at";
  // sady: فیلترها و سورت فروشگاه
  bundle_type?: "odm" | "oem";
  is_sellable?: boolean;
  bundle_tag_id?: number;
  bundle_badge_id?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "oldest";
}

// sady: خروجی GET /admin/bundles/shop-filters
export interface BundleShopFilters {
  categories: Array<{
    id: number;
    name: string;
    slug?: string;
    parent_id?: number | null;
  }>;
  tags: Array<{ id: number; name: string; slug?: string }>;
  badges: Array<{
    id: number;
    name: string;
    slug?: string;
    color?: string | null;
    icon?: string | null;
  }>;
}

/** Renders `normal(vip)` (e.g. `8(2)`); null when both are missing. */
export function formatBundleLeadTime(
  normal?: number | null,
  vip?: number | null
): string | null {
  if (normal == null && vip == null) return null;
  // sady: نمایش خوانا و مرتب زمان تامین: «عادی 7 / VIP 3»
  const parts: string[] = [];
  if (normal != null) parts.push(`عادی ${normal}`);
  if (vip != null) parts.push(`VIP ${vip}`);
  return parts.join(" / ");
}

/**
 * Row returned by GET /admin/bundles/product-options. Only variation products
 * (parent_id set) are ever returned; `name` is already formatted as
 * "parent_name - variation_name".
 */
export interface BundleProductOption {
  id: number;
  name: string;
  parent_id: number | null;
  parent_name?: string | null;
  variation_name?: string | null;
  sku?: string | null;
  color?: {
    id: number;
    name: string;
    hex: string;
  } | null;
  // Optional extras consumed by the BOM/branding UI when the API provides them.
  product_type?: string | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  is_brandable?: boolean;
  /** True when the variation has any `product-files` (die-cut, template, …). */
  has_files?: boolean;
  featured_image?: string | null;
  featured_image_id?: number | null;
}

export interface BundleProductOptionQueryParams extends DataTableQueryParams {
  parent_id?: number;
  /** Filter to products that support branding (backend `is_brandable`). */
  is_brandable?: boolean;
}

/** Builds the nested BOM tree from a flat pivot list (defensive). */
export function buildBomTree(items: BomItem[]): BomItem[] {
  const map = new Map<number, BomItem>();
  items.forEach((n, i) =>
    map.set(n.id ?? i, { ...n, children: n.children ?? [] })
  );
  const roots: BomItem[] = [];
  map.forEach((node) => {
    if (node.parent_id != null && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children!.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}