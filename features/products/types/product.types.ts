// features/products/types/product.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { MediaItem } from "@/features/media/types";

export type { MediaItem };
export type { PaginatedResponse };

export interface ProductCategorySelectOption {
  value: number;
  label: string;
  /** Nesting level for tree options (0 = root). */
  depth?: number;
}

export interface DepotWarehouseOption {
  id: number;
  name: string;
}

export interface ProductDimensions {
  length?: number | null;
  width?: number | null;
  height?: number | null;
}

/** Resolved media reference as returned by the API (id + url). */
export interface MediaReference {
  id: number;
  url: string;
}

/** Resolved color reference as returned by the API. */
export interface ProductColor {
  id: number;
  name: string;
  hex: string;
}

export interface ProductFile {
  id: number;
  url: string;
  file_name?: string;
  mime_type?: string;
  size?: number;
  title?: string | null;
  reupload_on_replacement: boolean;
}

export interface ProductSupplier {
  id: number;
  name?: string;
  is_primary: boolean;
  inquiries_enabled: boolean;
  supplier_sku?: string | null;
  last_quoted_price?: number | null;
  last_quoted_at?: string | null;
}

export interface Product {
  id: number;
  product_type?: string | null;
  product_type_label?: string | null;
  name: string;
  /** "Parent - Variation" for variations, otherwise the name (when provided). */
  display_name?: string | null;
  parent_name?: string | null;
  slug?: string;
  sku?: string | null;
  product_sepidar_code?: string | null;
  short_description?: string | null;
  long_description?: string | null;
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  parent_id?: number | null;
  is_variation?: boolean;
  is_archived?: boolean;
  is_brandable?: boolean;
  has_files?: boolean;
  metadata?: Record<string, unknown> | null;
  color_id?: number | null;
  color?: ProductColor | null;
  expiration_date?: string | null;
  category_id?: number | null;
  category?: { id: number; name: string; slug?: string; parent_id?: number | null } | null;
  /** Full category breadcrumb, e.g. "ظروف و آشپزخانه / ماگ" (read-only, when provided). */
  category_path?: string | null;
  brand_id?: number | null;
  brand?: { id: number; name: string; slug?: string } | null;
  unit_of_measure_id?: number | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  // Printed-specific (چاپی)
  material?: string | null;
  has_fixed_size?: boolean;
  size_type?: "boxed" | "unboxed" | null;
  box_length?: number | null;
  box_width?: number | null;
  box_height?: number | null;
  // Additional info
  storage_info?: string | null;
  /** Default (depot) warehouse; null means the main warehouse. */
  warehouse_id?: number | null;
  warehouse?: { id: number; name: string; is_depot?: boolean } | null;
  has_expiration?: boolean;
  needs_serial?: boolean;
  // Variations (products with parent_id)
  variations?: Array<{
    id: number;
    name: string;
    display_name?: string | null;
    sku?: string | null;
    color_id?: number | null;
    color?: ProductColor | null;
  }>;
  // Read-only pricing — products are only sold inside bundles.
  sale_price?: number | string | null;
  sale_price_min?: number | string | null;
  sale_price_max?: number | string | null;
  sale_price_dollar?: number | null;
  sale_price_dollar_min?: number | null;
  sale_price_dollar_max?: number | null;
  has_sale_price?: boolean;
  lowest_valid_price?: number | string | null;
  minimum_lead_time?: number | null;
  allow_inquiry?: boolean;
  // Media (upload-first, attach by id).
  featured_image_id?: number | null;
  featured_image?: string | null;
  gallery?: MediaReference[];
  files?: ProductFile[];
  // Suppliers (exactly one primary).
  suppliers?: ProductSupplier[];
  /** Creator admin id; used for `products.manage.own` ownership. */
  created_by?: number | null;
  creator?: { id: number; full_name: string } | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export type ProductBundleRole = "main" | "alternative" | "branding";

/** Row of `GET /admin/products/{product}/bundle-usage`. */
export interface ProductBundleUsage {
  id: number;
  name: string;
  roles: ProductBundleRole[];
}

export interface ProductQueryParams extends DataTableQueryParams {
  id?: number;
  product_sepidar_code?: string;
  product_type?: string;
  category_id?: number;
  brand_id?: number;
  parent_id?: number;
  has_sale_price?: boolean;
  sale_price_min?: number;
  sale_price_max?: number;
  archived?: boolean;
  sort_by?:
    | "id"
    | "name"
    | "sku"
    | "product_type"
    | "sale_price"
    | "lowest_valid_price"
    | "created_at";
}