// features/colors/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface Color {
  id: number;
  name: string;
  hex: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ColorQueryParams extends DataTableQueryParams {
  is_active?: boolean;
  sort_by?: "id" | "name" | "created_at";
}

/** Option shape shared by color selects (value = integer color id). */
export interface ColorSelectOption {
  value: number;
  label: string;
  hex: string;
}