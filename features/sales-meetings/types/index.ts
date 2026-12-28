// features/sales-meetings/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface SalesMeeting {
  id: number;
  lead_id: number;
  lead?: {
    id: number;
    full_name?: string | null;
    organization_name?: string | null;
    lead_code?: string | null;
    stage?: string | null;
    stage_label?: string | null;
    // sady: وضعیت مغایرت برای قفل اقدامات در کارتابل فروش
    information_discrepancy?: boolean | null;
    information_discrepancy_status?: string | null;
    has_unresolved_discrepancy?: boolean;
    // sady: مهلت SLA و دلیل آزادسازی برای شمارش معکوس
    sla_deadline?: string | null;
    sla_released_reason?: string | null;
    sla_minutes?: number | null;
    sla_expired?: boolean;
  } | null;
  expert?: { id: number; full_name?: string | null } | null;
  /** showroom | fast_track | customer_site */
  route?: string | null;
  route_label?: string | null;
  date?: string | null;
  time?: string | null;
  /** Display fallback when there is no schedule (e.g. «فست‌ترک», «بدون زمان‌بندی»). */
  schedule_label?: string | null;
  /** scheduled | completed | customer_no_show | expert_no_show | cancelled */
  status?: string | null;
  status_label?: string | null;
  completion_percent?: number | null;
  result?: string | null;
  no_show_reason?: string | null;
  can_take?: boolean;
  can_assign?: boolean;
  can_manage?: boolean;
  notes?: SalesMeetingNote[];
}

export interface SalesMeetingNote {
  id: number;
  title?: string | null;
  body: string;
  /** sale | marketing | crm */
  side?: string | null;
  /** lead_create | evaluation | funnel stage; null for CRM. */
  stage?: string | null;
  /** Lead row id (`leads.id`, شناسه لید). */
  lead_id?: number | null;
  /** Pre-invoice code (`leads.lead_code`, کد پیش‌فاکتور). */
  lead_code?: string | null;
  author?: string | null;
  created_at?: string | null;
}

export interface SalesMeetingQueryParams extends DataTableQueryParams {
  status?: string;
  /** sady: فقط ملاقات‌های منقضی‌شده (لید به‌خاطر SLA در استخر سرد). */
  expired?: boolean;
  /** sady: مرحله فانل لید (مثل funnel_3، funnel_4). */
  stage?: string;
}

export interface SalesMeetingStats {
  total?: number;
  scheduled?: number;
  completed?: number;
  // sady: شمارش ملاقات‌های لیدهای Funnel 3 و پیش‌فاکتور
  funnel_3?: number;
  funnel_4?: number;
  // sady: تعداد ملاقات‌های لیدهای از Funnel 5 به بعد (فاکتور)
  invoiced?: number;
  customer_no_show?: number;
  expert_no_show?: number;
  cancelled?: number;
  // sady: تعداد ملاقات‌های منقضی‌شده (جدا از انجام‌شده)
  expired?: number;
}

export type SalesRequestBriefType = "showroom" | "customer_site" | "fast_track";

export interface SalesRequestBrief {
  type: SalesRequestBriefType;
  type_label: string;
  date?: string | null;
  time?: string | null;
  address?: string | null;
  text: string;
}

export interface SalesRequestPreview {
  lead_id: number;
  brief: SalesRequestBrief;
}
