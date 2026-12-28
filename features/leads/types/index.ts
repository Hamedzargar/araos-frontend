// features/leads/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type LeadItemType = "product" | "bundle" | "custom_product" | "blueroom";

export type PhoneType = "phone" | "fixed";

export interface CustomerUserPhone {
  id: number;
  type: PhoneType;
  type_label?: string | null;
  number: string;
  extension?: string | null;
  is_default: boolean;
}

export interface LeadItemComponent {
  id: number;
  product?: {
    id: number;
    name: string;
    featured_image?: string | null;
  } | null;
  quantity: number;
  status: string;
  price_status?: string | null;
}

export interface DataEntryRequest {
  id: number;
  name: string;
  photo_media_id?: number | null;
  // sady: آدرس عکس آپلودشده درخواست
  photo_url?: string | null;
  quantity: number;
  status: string;
  product?: { id: number; name: string } | null;
  assigned_to?: number | null;
}

export interface LeadItem {
  id: number;
  type: LeadItemType;
  product?: {
    id: number;
    name: string;
    featured_image?: string | null;
  } | null;
  bundle?: {
    id: number;
    name: string;
    featured_image?: string | null;
  } | null;
  custom_name?: string | null;
  custom_photo_media_id?: number | null;
  custom_photo_url?: string | null;
  quantity: number;
  status: string;
  price_status?: string | null;
  // sady: قیمت تاییدشده و تاریخ اعتبار آن
  approved_unit_price?: number | null;
  approved_total_price?: number | null;
  approved_price_expires_at?: string | null;
  components?: LeadItemComponent[];
  data_entry_request?: DataEntryRequest | null;
}

export interface LeadItemsSummary {
  products: number;
  bundles: number;
  custom_products: number;
  pending_price: number;
  priced?: number;
  awaiting_data_entry: number;
}

export interface LeadItemsResponse {
  items: LeadItem[];
  summary: LeadItemsSummary;
}

export interface LeadCategory {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  /** Scoring weight (0..10) used when the dropdown type is scored. */
  score?: number | null;
}

export interface LeadAssignment {
  id: number;
  lead_id: number;
  customer_id?: number | null;
  organization_unit?: string | null;
  admin_id: number;
  admin?: { id: number; full_name?: string | null } | null;
  role: string;
  stage?: string | null;
  assigned_at?: string | null;
  released_at?: string | null;
  released_reason?: string | null;
  // sady: مهلت SLA برای شمارش معکوس
  deadline?: string | null;
  deadline_jalali?: string | null;
  sla_minutes?: number | null;
}

export interface LeadNextAction {
  key: string;
  label: string;
  can_act: boolean;
}

export interface Lead {
  id: number;
  // Contact / organization
  full_name?: string | null;
  organization_name?: string | null;
  customer_id?: number | null;
  customer_user_id?: number | null;
  customer?: {
    id: number;
    legal_name: string;
    trade_name?: string | null;
  } | null;
  organizational_unit?: string | null;
  organizational_unit_label?: string | null;
  organizational_position?: string | null;
  organizational_position_label?: string | null;
  phone?: string | null;
  phone_type?: PhoneType | null;
  phone_type_label?: string | null;
  phone_extension?: string | null;
  phones?: CustomerUserPhone[];
  email?: string | null;
  input_source_id?: number | null;
  input_source?: {
    id: number;
    name: string;
    requires_referrer?: boolean;
    requires_other_name?: boolean;
  } | null;
  industry?: string | null;
  industry_label?: string | null;
  /** Free-text "other" values keyed by dropdown type (flow 30 §7). */
  other_values?: Record<string, string> | null;

  // Pipeline / assignment
  admin_id?: number | null;
  admin?: { id: number; full_name?: string | null; email?: string } | null;
  stage?: string | null;
  stage_label?: string | null;
  // sady: مهلت SLA و دلیل آزادسازی برای شمارش معکوس
  sla_deadline?: string | null;
  sla_released_reason?: string | null;
  sla_minutes?: number | null;
  pool?: string | null;
  pool_label?: string | null;
  score?: number | null;
  /** Score-based level: diamond | golden | silver | stone. */
  level?: string | null;
  level_label?: string | null;
  completion_percent?: number | null;

  // v2 lead fields
  lead_type?: string | null;
  lead_type_label?: string | null;
  interaction_type?: string | null;
  interaction_type_label?: string | null;
  connection_type?: string | null;
  connection_type_label?: string | null;
  request_category?: { id: number; name: string } | null;
  request_title?: string | null;
  referrer_name?: string | null;
  referrer_phone?: string | null;
  other_channel_name?: string | null;
  lead_code?: string | null;
  created_by?: number | null;

  // Qualification
  order_size?: string | null;
  order_size_label?: string | null;
  total_budget?: number | null;
  purchase_volume?: number | null;
  purchase_intent?: string | null;
  purchase_intent_label?: string | null;

  // Connection / scheduling
  showroom_slot_id?: number | null;
  customer_site_suggested_date?: string | null;
  customer_site_suggested_time?: string | null;
  customer_site_address?: string | null;
  customer_site_address_id?: number | null;

  // Funnel actions
  next_action?: LeadNextAction | null;
  shop_data_complete?: boolean;
  can_create_pre_invoice?: boolean;
  /** Card/action flags from LeadResource. */
  can_take?: boolean;
  can_assign?: boolean;
  can_manage?: boolean;

  // Rejection
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;

  // 3-1 informational "not interested" reason
  not_interested_reason?: { id: number; title: string } | null;
  /** Snapshot title saved when the not-interested reason was recorded. */
  not_interested_reason_title?: string | null;
  not_interested_notes?: string | null;

  // Second lead (existing customer + org unit)
  is_second_lead?: boolean;
  customer_locked?: boolean;
  second_lead_evaluated_at?: string | null;

  // Information discrepancy (3-1 gate)
  information_discrepancy?: boolean;
  information_discrepancy_notes?: string | null;
  information_gate_completed?: boolean;

  items?: LeadItem[];
  assignments?: LeadAssignment[];
  created_at?: string;
  updated_at?: string;
}

export type LeadImportRowStatus = "created" | "skipped" | "failed";

export interface LeadImportRow {
  row: number;
  status: LeadImportRowStatus;
  lead_id?: number;
  trade_name?: string | null;
  /** Present on `created` rows — true when the row went to the CRM queue. */
  is_second_lead?: boolean;
  /** Present on `skipped` rows — currently always `duplicate`. */
  reason?: string;
  /** Present on `failed` rows, keyed by field (or `row`). */
  errors?: Record<string, string[] | string>;
}

export interface LeadImportResult {
  total_rows: number;
  created: number;
  skipped: number;
  failed: number;
  rows: LeadImportRow[];
}

export interface LeadQueryParams extends DataTableQueryParams {
  stage?: string;
  exclude_stage?: string;
  pool?: string;
  input_source_id?: number;
  admin_id?: number;
  sort_by?: "id" | "created_at" | "score";
}

export interface LeadStats {
  lead?: number;
  funnel_1_1?: number;
  funnel_2_1?: number;
  funnel_2_2?: number;
  funnel_3?: number;
  funnel_4?: number;
  funnel_5?: number;
  invoiced?: number;
  cold_pool?: number;
  death_pool?: number;
  cancelled?: number;
  total?: number;
}

/** Append-only note on a lead (shared `notes` table). */
export interface LeadNote {
  id: number;
  title?: string | null;
  body: string;
  /** Stage at creation (legacy). */
  context?: string | null;
  /** marketing | sale | crm */
  side?: string | null;
  /** lead_create | evaluation | funnel_1_1 … funnel_5; null for CRM. */
  stage?: string | null;
  /** Lead row id (`leads.id`, شناسه لید). */
  lead_id?: number | null;
  /** Pre-invoice code (`leads.lead_code`, کد لید). */
  lead_code?: string | null;
  noted_by?: number | null;
  author?: { id: number; full_name?: string | null } | null;
  created_at?: string;
}

/** Combined lead + meeting notes feed (`GET /admin/leads/{lead}/notes-feed`). */
export interface LeadFeedNote {
  id: number;
  body: string;
  title?: string | null;
  side?: string | null;
  stage?: string | null;
  /** Lead row id (`leads.id`, شناسه لید). */
  lead_id?: number | null;
  /** Pre-invoice code (`leads.lead_code`, کد لید). */
  lead_code?: string | null;
  author?: { id: number; full_name?: string | null } | null;
  created_at?: string;
  source: "lead" | "meeting";
  meeting?: {
    id: number;
    route?: string | null;
    route_label?: string | null;
    date?: string | null;
    time?: string | null;
  } | null;
}

/** Org unit that already has a negotiator binding (CRM add-lead). */
export interface UnitWithNegotiator {
  organization_unit: string;
  admin: { id: number; full_name?: string | null };
}

/** Customer-scoped history for one admin in the second-lead brief. */
export interface SecondLeadBriefCustomerHistory {
  leads?: number;
  completed_leads?: number;
  meetings?: number;
  pre_invoices?: number;
  sales?: number;
  last_activity_at?: string | null;
}

/**
 * One admin row in the second-lead brief.
 * Global statistics + history scoped to the current customer.
 */
export interface SecondLeadBriefAdmin {
  id: number;
  full_name?: string | null;
  /** Global: completed leads (prospectors). */
  completed_leads?: number;
  /** Global: meetings / pre-invoices / sales (negotiators). */
  meetings?: number;
  pre_invoices?: number;
  sales?: number;
  /** History scoped to the current customer. */
  customer_history?: SecondLeadBriefCustomerHistory | null;
}

export interface SecondLeadBrief {
  prospectors: SecondLeadBriefAdmin[];
  negotiators: SecondLeadBriefAdmin[];
}

export interface SecondLeadBriefResponse {
  lead: Lead;
  brief: SecondLeadBrief;
  notes?: LeadNote[];
}

export interface SecondLeadEvaluatePayload {
  prospector_id: number;
  negotiator_id: number;
}

/** Body of POST /admin/customers/{customer}/leads (CRM add-lead). */
export interface CustomerLeadCreatePayload {
  organizational_unit: string;
  full_name: string;
  phone?: string;
  phone_type?: "phone" | "fixed";
  phone_extension?: string | null;
  lead_type: string;
  interaction_type: string;
  input_source_id: number;
  referrer_name?: string | null;
  referrer_phone?: string | null;
  other_channel_name?: string | null;
  other_values?: Record<string, string> | null;
  note?: string | null;
}
