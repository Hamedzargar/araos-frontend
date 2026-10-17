// features/input-requests/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface InputRequest {
  id: number;
  name: string;
  company?: string | null;
  organizational_unit?: string | null;
  organizational_unit_label?: string | null;
  organizational_role?: string | null;
  organizational_role_label?: string | null;
  input_source?: { id: number; name: string } | null;
  /** pending_approval | approved | rejected */
  status: string;
  created_at?: string;
}

export interface InputRequestQueryParams extends DataTableQueryParams {
  status?: string;
}
