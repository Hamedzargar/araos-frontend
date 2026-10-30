// features/leads/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface LeadBundle {
  id?: number;
  bundle_id: number;
  bundle?: { id: number; name: string } | null;
  quantity: number;
  bundle_needed_date?: string | null;
}

export interface Lead {
  id: number;
  /** Unique lead code (falls back to id). */
  code?: string | number | null;
  // Contact / organization
  full_name?: string | null;
  organization_name?: string | null;
  customer_id?: number | null;
  customer?: { id: number; legal_name: string } | null;
  organizational_unit?: string | null;
  organizational_position?: string | null;
  phone?: string | null;
  email?: string | null;
  input_source_id?: number | null;
  input_source?: { id: number; name: string } | null;
  industry?: string | null;
  organization_work_area?: string | null;

  // Pipeline / assignment
  admin_id?: number | null;
  admin?: { id: number; full_name?: string | null; email?: string } | null;
  stage?: string | null;
  stage_label?: string | null;
  pool?: string | null;
  score?: number | null;
  /** Score-based level: diamond | golden | silver | stone. */
  level?: string | null;
  level_label?: string | null;
  completion_percent?: number | null;
  deadline?: string | null;
  is_outbound?: boolean;

  // Qualification
  order_size?: string | null;
  total_budget?: number | null;
  time_lead_needs_to_order?: string | null;
  lead_goal?: string | null;
  purchase_volume?: number | null;
  occasion?: string | null;
  purchase_intent?: string | null;

  // Interaction
  preferred_interaction_type?: string | null;
  interaction_status?: string | null;
  showroom_slot_id?: number | null;
  customer_site_suggested_date?: string | null;
  customer_site_suggested_time?: string | null;
  customer_site_address?: string | null;
  customer_site_address_id?: number | null;

  pre_invoice_code?: string | null;

  // Rejection
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;

  /** Remaining SLA minutes (cartable timer). */
  sla_minutes?: number | null;
  /** Cartable milestone checklist. */
  milestones?: {
    order_size?: boolean;
    purchase_intent?: boolean;
    meeting?: boolean;
    sales_approval?: boolean;
  };

  bundles?: LeadBundle[];
  created_at?: string;
  updated_at?: string;
}

export interface LeadQueryParams extends DataTableQueryParams {
  stage?: string;
  pool?: string;
  input_source_id?: number;
  admin_id?: number;
  is_outbound?: boolean;
  sort_by?: "id" | "created_at" | "deadline" | "score";
}

export interface LeadStats {
  lead?: number;
  base_pool?: number;
  assigned_to_admin?: number;
  reached_to_sale?: number;
  sale_assigned?: number;
  sale_manager?: number;
  pre_invoice?: number;
  invoiced?: number;
  cold_pool?: number;
  death_pool?: number;
  total?: number;
}

/** Append-only note on a lead (the "تاریخچه یادداشت‌ها" timeline). */
export interface LeadNote {
  id: number;
  title?: string | null;
  body: string;
  lead_stage?: string | null;
  lead_stage_label?: string | null;
  noted_by?: number | null;
  noter?: { id: number; full_name?: string | null } | null;
  created_at?: string;
}
