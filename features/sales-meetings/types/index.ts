// features/sales-meetings/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface SalesMeeting {
  id: number;
  lead_id: number;
  lead?: {
    id: number;
    full_name?: string | null;
    organization_name?: string | null;
    pre_invoice_code?: string | null;
  } | null;
  expert?: { id: number; full_name?: string | null } | null;
  /** showroom | fast_track | customer_site */
  route?: string | null;
  date?: string | null;
  time?: string | null;
  status?: string | null;
  completion_percent?: number | null;
}

export interface SalesMeetingQueryParams extends DataTableQueryParams {
  status?: string;
}

export interface SalesMeetingStats {
  pending_decision?: number;
  completed?: number;
  customer_no_show?: number;
  expert_no_show?: number;
}
