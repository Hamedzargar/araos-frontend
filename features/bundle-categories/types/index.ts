// features/bundle-categories/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface BundleCategory {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  parent?: Pick<BundleCategory, "id" | "name" | "slug"> | null;
  children?: BundleCategory[];
  bundles_count?: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface BundleCategoryQueryParams extends DataTableQueryParams {
  sort_by?: "id" | "name" | "created_at";
  tree?: boolean;
}