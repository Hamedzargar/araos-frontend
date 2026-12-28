// features/warehouses/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface Warehouse {
  id: number;
  name: string;
  address: string | null;
  is_main: boolean;
  is_depot: boolean;
  is_active: boolean;
  stock_count: number;
  users_count: number;
  created_at: string;
  updated_at: string;
}

export interface WarehouseQueryParams extends DataTableQueryParams {
  is_depot?: boolean;
}

/** `is_main` is create-only (the PUT endpoint doesn't accept it). */
export interface WarehouseUpdatePayload {
  name: string;
  address: string;
  is_active: boolean;
  is_depot: boolean;
}

/** A warehouse user is an existing admin assigned via the `warehouse_admin` pivot. */
export interface WarehouseUser {
  id: number;
  name: string;
  phone: string;
}

export type WarehouseUserQueryParams = DataTableQueryParams;

export interface WarehouseStockItem {
  id: number;
  warehouse_id: number;
  product_id: number;
  product: { id: number; name: string; sku: string };
  product_name: string;
  /** The product's SKU. */
  barcode: string;
  /** Same as `on_hand`. */
  quantity: number;
  on_hand: number;
  reserved: number;
  available: number;
}

export interface WarehouseStockQueryParams extends DataTableQueryParams {
  warehouse_id?: number;
}

/** Body of `POST /admin/warehouse-stock/adjust` (writes an `adjustment` movement). */
export interface AdjustStockPayload {
  warehouse_id: number;
  product_id: number;
  /** Signed delta applied to `on_hand` (negative reduces). */
  quantity: number;
  notes?: string;
}
