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
  // sady: قیمت تاییدشده (تامین) و تاریخ اعتبار آن
  approved_unit_price?: number | null;
  approved_total_price?: number | null;
  approved_price_expires_at?: string | null;
  // sady: قیمت فروش
  sale_unit_price?: number | null;
  sale_total_price?: number | null;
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
  sla_expired?: boolean;
  pool?: string | null;
  pool_label?: string | null;
  /** sady: منبع استخر سرد (sales = از Funnel 3 به بعد) */
  cold_pool_source?: "sales" | "marketing" | "crm" | null;
  /** sady: لید از کانال CRM است */
  is_crm_origin?: boolean;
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
  /** sady: شناسه فاکتور/سفارش (کد سفارش بعد از صدور پیش‌فاکتور) */
  invoice_id?: number | null;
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
  /** LeadResource.is_pending_assignment: evaluation `team_lead` lead awaiting specialist assignment. */
  is_pending_assignment?: boolean;

  // Rejection
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;

  // 3-1 informational "not interested" reason
  not_interested_reason?: { id: number; title: string } | null;
  /** Snapshot title saved when the not-interested reason was recorded. */
  not_interested_reason_title?: string | null;
  not_interested_notes?: string | null;

  // Existing-customer lead / CRM cartable referral
  customer_locked?: boolean;
  // CRM cartable referral
  crm_referred_at?: string | null;
  crm_specialist_id?: number | null;
  crm_specialist?: { id: number; full_name?: string | null } | null;

  // Information discrepancy (3-1 gate)
  information_discrepancy?: boolean;
  information_discrepancy_notes?: string | null;
  information_gate_completed?: boolean;
  /** sady: آیا جلسهٔ فروش این لید انجام شده است؟ */
  has_completed_meeting?: boolean;
  // sady: بررسی مغایرت توسط تیم لید مارکتینگ
  information_discrepancy_status?: "confirmed" | "rejected" | null;
  information_discrepancy_reviewed_at?: string | null;
  information_discrepancy_reviewed_by?: number | null;
  information_discrepancy_corrected_at?: string | null;
  has_unresolved_discrepancy?: boolean;
  death_pool_permanent?: boolean;
  /** sady: امکان بازگشت از استخر خاموش به کولد (فقط سرپرست تیم مارکتینگ) */
  can_return_to_cold?: boolean;
  /** sady: لید قبلی (گذاشته) که این لید از اصلاح آن ساخته شده است */
  previous_lead_id?: number | null;
  previous_lead?: {
    id: number;
    full_name?: string | null;
    lead_code?: string | null;
    stage?: string | null;
    stage_label?: string | null;
  } | null;
  can_review_discrepancy?: boolean;
  can_edit_discrepancy_customer?: boolean;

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
  /** sady: فیلتر لیدهای دارای مغایرت اطلاعات */
  discrepancy?: boolean;
  exclude_stage?: string;
  /** sady: فیلتر لیدهای در انتظار تخصیص کارشناس */
  pending_assignment?: boolean;
  /** sady: فیلتر منبع استخر سرد (marketing / sales / crm) */
  cold_pool_source?: string;
  pool?: string;
  input_source_id?: number;
  admin_id?: number;
  /** CRM cartable: restrict to leads assigned to the acting admin. */
  mine?: boolean;
  sort_by?: "id" | "created_at" | "score";
}

export interface CrmCartableStats {
  total: number;
  pending_evaluation: number;
  funnel_2_1: number;
  funnel_2_2: number;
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
  /** sady: تعداد لیدهای دارای مغایرت اطلاعات */
  discrepancy?: number;
  /** sady: تعداد لیدهای در انتظار تخصیص کارشناس */
  pending_assignment?: number;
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
  /** Pre-invoice code (`leads.lead_code`, کد پیش‌فاکتور). */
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
  /** Pre-invoice code (`leads.lead_code`, کد پیش‌فاکتور). */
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

/** sady: یادداشت لید گذشته */
export interface PreviousLeadNote {
  id: number;
  title?: string | null;
  body?: string | null;
  context?: string | null;
  side?: string | null;
  stage?: string | null;
  author?: { id: number; full_name?: string | null } | null;
  created_at?: string | null;
}

/** sady: جلسه فروش لید گذشته */
export interface PreviousLeadMeeting {
  id: number;
  route?: string | null;
  route_label?: string | null;
  date?: string | null;
  time?: string | null;
  status?: string | null;
  status_label?: string | null;
  expert?: string | null;
  no_show_reason?: string | null;
  result?: string | null;
}

/** sady: هر لید گذشته به همراه تمام جزییات (برای کارت «لیدهای گذشته») */
export interface PreviousLeadEntry {
  lead: Lead;
  notes: PreviousLeadNote[];
  meetings: PreviousLeadMeeting[];
}

/** Org unit that already has a negotiator binding (CRM add-lead). */
export interface UnitWithNegotiator {
  organization_unit: string;
  admin: { id: number; full_name?: string | null };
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
