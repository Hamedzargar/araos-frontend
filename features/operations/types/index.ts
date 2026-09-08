// features/operations/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type AdjustmentType =
  | "set"
  | "increase_percent"
  | "decrease_percent"
  | "increase_flat"
  | "decrease_flat";

export type DeactivateBehavior =
  | "out_of_stock"
  | "remove_product"
  | "remove_customization";

export interface OperationGroup {
  id: number;
  name: string;
  slug?: string;
  is_active?: boolean;
  paused_at?: string | null;
  operations?: Operation[];
  created_at?: string;
}

export interface Operation {
  id: number;
  name: string;
  operation_group_id?: number | null;
  price?: number | string | null;
  is_active?: boolean;
  last_price_updated_at?: string | null;
  group?: OperationGroup | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface OperationQueryParams extends DataTableQueryParams {
  operation_group_id?: number;
  sort_by?: "id" | "name" | "price" | "created_at";
}

export interface BulkPriceUpdatePayload {
  operation_group_id: number;
  operation_ids?: number[];
  price: number | string;
  adjustment_type: AdjustmentType;
}

export interface DeactivateGroupPayload {
  behavior: DeactivateBehavior;
  category_ids?: number[];
  product_ids?: number[];
}

export const ADJUSTMENT_TYPES: Record<AdjustmentType, string> = {
  set: "تنظیم مستقیم",
  increase_percent: "افزایش درصدی",
  decrease_percent: "کاهش درصدی",
  increase_flat: "افزایش مبلغ ثابت",
  decrease_flat: "کاهش مبلغ ثابت",
};

export const DEACTIVATE_BEHAVIORS: Record<DeactivateBehavior, string> = {
  out_of_stock: "ناموجود کردن",
  remove_product: "حذف محصول",
  remove_customization: "حذف سفارشی‌سازی",
};