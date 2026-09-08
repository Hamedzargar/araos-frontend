// features/extra-fees/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type ExtraFeeType = "flat" | "percentage";
export type FeeVisibility = "public" | "private";

export interface ExtraFee {
  id: number;
  name: string;
  type: ExtraFeeType;
  value: number | string;
  is_active: boolean;
  visibility: FeeVisibility;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface ExtraFeeQueryParams extends DataTableQueryParams {
  visibility?: FeeVisibility;
  sort_by?: "id" | "name" | "value" | "created_at";
}