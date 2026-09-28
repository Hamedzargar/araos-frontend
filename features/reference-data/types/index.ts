// features/reference-data/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";
import type { SupplierStatus } from "@/features/suppliers/types/supplier.types";

export interface Brand {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  parent?: Brand | null;
  children?: Brand[];
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  parent?: Category | null;
  children?: Category[];
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface ProductTag {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface BundleTag {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface ProductBadge {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface BundleBadge {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface WorkArea {
  id: number;
  name: string;
  slug?: string;
  created_at?: string;
  deleted_at?: string | null;
}

export interface Supplier {
  id: number;
  name: string;
  legal_name?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: SupplierStatus;
  is_active?: boolean;
  address?: unknown;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface UnitOfMeasure {
  id: number;
  name: string;
  symbol?: string | null;
  created_at?: string;
  deleted_at?: string | null;
}

export interface ReferenceQueryParams extends DataTableQueryParams {
  sort_by?: "id" | "name" | "created_at";
  tree?: boolean;
}

export type ReferenceRow =
  | Brand
  | Category
  | Supplier
  | UnitOfMeasure
  | ProductTag
  | BundleTag
  | ProductBadge
  | BundleBadge
  | WorkArea;