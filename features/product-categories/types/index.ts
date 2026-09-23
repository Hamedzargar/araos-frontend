// features/product-categories/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface ProductCategory {
  id: number;
  name: string;
  slug?: string;
  parent_id?: number | null;
  parent?: Pick<ProductCategory, "id" | "name" | "slug"> | null;
  children?: ProductCategory[];
  products_count?: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface ProductCategoryQueryParams extends DataTableQueryParams {
  sort_by?: "id" | "name" | "created_at";
  tree?: boolean;
}
