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

export interface BundleTag {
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

export interface SupplierCategory {
  id: number;
  name: string;
  slug?: string;
  is_active?: boolean;
  created_at?: string;
  deleted_at?: string | null;
}

export interface Supplier {
  id: number;
  nature?: "legal" | "natural";
  name: string;
  legal_name?: string | null;
  supplier_name?: string | null;
  supplier_sepidar_code?: string | null;
  contact_name?: string | null;
  contact_mobile?: string | null;
  email?: string | null;
  is_profile_completed?: boolean;
  is_printed_only?: boolean;
  status?: SupplierStatus;
  is_active?: boolean;
  is_approved?: boolean;
  assigned_admin_id?: number | null;
  assigned_admin?: { id: number; full_name: string } | null;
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
  status?: SupplierStatus;
  nature?: "legal" | "natural";
  is_active?: boolean;
  supplier_sepidar_code?: string;
  name?: string;
  mobile?: string;
  category_id?: number;
  category_ids?: number[];
  work_area_id?: number;
  work_area_ids?: number[];
  type?: "internal" | "commercial";
  assigned_admin_id?: number;
  rating?: number;
  rating_min?: number;
  rating_max?: number;
}

export type ReferenceRow =
  | Brand
  | Category
  | Supplier
  | UnitOfMeasure
  | BundleTag
  | BundleBadge
  | WorkArea
  | SupplierCategory;