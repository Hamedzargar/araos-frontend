// features/operation-bundles/types/index.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export type { PaginatedResponse };

/** Derived by the backend: completed once assemble_time AND extra_fees are set. */
export type OperationBundleStatus = "pending" | "completed";

/** sady: آمار وضعیت‌ها برای کارت‌های صفحه عملیات محصولات. */
export interface OperationBundleStats {
  total: number;
  pending: number;
  completed: number;
}

export interface MoneyValue {
  dollar: number | null;
  rial: number | null;
}

/** Row of GET /admin/operation/bundles. */
export interface OperationBundleListItem {
  id: number;
  name: string;
  bundle_sepidar_code?: string | null;
  bundle_type?: string | null;
  bundle_type_label?: string | null;
  bundle_category?: {
    id: number;
    name: string;
    slug?: string;
    parent_id?: number | null;
  } | null;
  // sady: قیمت فروشگاه (ریال/دلار) برای ستون لیست عملیات
  bundle_price?: MoneyValue;
  // sady: وضعیت عملیات (در انتظار / تکمیل شده)
  status: OperationBundleStatus;
  lead_time_normal?: number | null;
  lead_time_vip?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** GET /admin/operation/bundles/{bundle}. */
export interface OperationBundle {
  id: number;
  name: string;
  slug?: string;
  bundle_type?: string | null;
  bundle_type_label?: string | null;
  /** Identity card (BundleResource fields). */
  featured_image?: string | null;
  site_description?: string | null;
  sale_description?: string | null;
  assemble_time?: number | null;
  /** Extra fees percentage (e.g. 12 = 12%). */
  extra_fees?: number | null;
  operation_description?: string | null;
  status: OperationBundleStatus;
  supply_price: MoneyValue;
  sale_price: MoneyValue;
  /** Sale price + extra fees (dollar is the calculation source). */
  bundle_price: MoneyValue;
  profit_margin: number | null;
  /** `bundle_price.rial - sale_price.rial`; null until extra_fees and sale_price exist. */
  extra_fees_amount?: number | null;
  /** Max chosen-supplier systematic lead time across BOM nodes + brandings. */
  lead_time?: number | null;
  /** Constant 1 (day). */
  process_time?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface OperationBundleQueryParams extends DataTableQueryParams {
  status?: OperationBundleStatus;
  bundle_category_id?: number;
  archived?: boolean;
}

/** PUT /admin/operation/bundles/{bundle}. */
export interface UpdateOperationBundlePayload {
  assemble_time: number | null;
  extra_fees: number | null;
  operation_description: string | null;
}

export const OPERATION_BUNDLE_STATUS_LABELS: Record<OperationBundleStatus, string> = {
  pending: "در انتظار",
  completed: "تکمیل شده",
};
