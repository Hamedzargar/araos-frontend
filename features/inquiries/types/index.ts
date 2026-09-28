// features/inquiries/types/index.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { Product } from "@/features/products/types/product.types";
import type { RejectionReason } from "@/features/approval-requests/types/approval-request.types";

export type { RejectionReason };

/**
 * Inquiry-level state machine. Each value maps to the active checklist step:
 *   supplier_assignment → step 1 (تعیین تامین‌کننده)
 *   pricing             → step 2 (قیمت‌گذاری کالا)
 *   review              → step 3 (تایید قیمت کالا)
 *   approved / rejected → terminal states
 */
export type InquiryStatus =
  | "supplier_assignment"
  | "pricing"
  | "review"
  | "approved"
  | "rejected"
  | "cancelled"
  | "expired";

export type InquirySupplierStatus =
  | "assigned"
  | "pricing_submitted"
  | "approved"
  | "rejected";

export type InquiryStepKey = "assign_suppliers" | "pricing" | "approval";

export type InquiryChecklistStepStatus = "done" | "current" | "pending" | "rejected";

export interface InquiryChecklistStep {
  key: InquiryStepKey;
  done: boolean;
  status: InquiryChecklistStepStatus;
}

/** Computed checklist returned by the backend on every inquiry payload. */
export interface InquiryChecklist {
  total: number;
  done: number;
  steps: InquiryChecklistStep[];
}

export interface LeadTimeRange {
  id?: number;
  max_quantity: number;
  normal_days: number;
  vip_days: number;
}

export interface SupplierPricing {
  can_supply: boolean;
  offered_price?: number | string | null;
  unit_of_measure_id?: number | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  lead_time_ranges?: LeadTimeRange[];
  price_ttl?: string | null;
  notes?: string | null;
  not_suppliable_reason?: string | null;
}

export interface InquirySupplier {
  /** Supplier id (backend now returns the supplier id here). */
  id: number;
  inquiry_id: number;
  /** Canonical supplier id (redundant with `id`, kept for stability). */
  supplier_id: number;
  supplier?: { id: number; name: string } | null;
  status: InquirySupplierStatus;
  is_primary?: boolean;
  inquiries_enabled?: boolean;
  rating?: number | null;
  specialist?: { id: number; full_name: string } | null;
  pricing?: SupplierPricing | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  submitted_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Inquiry {
  id: number;
  request_code?: string | null;
  product_id: number;
  product?: Product | null;
  is_manual: boolean;
  status: InquiryStatus;
  /** Backend-computed checklist (done/total + per-step status). */
  checklist?: InquiryChecklist;
  currency?: string | null;
  notes?: string | null;
  submitted_at?: string | null;
  /** Inquiry-scoped rejection (mirrored onto each supplier entry). */
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  inquiry_suppliers?: InquirySupplier[];
  created_at?: string;
  updated_at?: string;
}

/** Entry of the supplier bank (approved + active suppliers with rating/specialist). */
export interface SupplierBankEntry {
  id: number;
  name: string;
  rating?: number | null;
  specialist?: { id: number; full_name: string } | null;
}

export interface InquiryQueryParams extends DataTableQueryParams {
  status?: InquiryStatus;
  is_manual?: boolean;
  product_id?: number;
  /** Filters to inquiries for products used in this bundle (derived from BOM). */
  bundle_id?: number;
  supplier_id?: number;
  sort_by?: "id" | "created_at" | "status";
}

export interface ManualInquiryPayload {
  product_id: number;
  notes?: string;
}

export interface AssignSuppliersPayload {
  supplier_ids: number[];
}

export interface LeadTimeRangePayload {
  max_quantity: number;
  normal_days: number;
  vip_days: number;
}

export interface SavePricingPayload {
  can_supply: boolean;
  offered_price?: number | null;
  unit_of_measure_id?: number | null;
  lead_time_ranges?: LeadTimeRangePayload[];
  price_ttl?: string | null;
  notes?: string | null;
  not_suppliable_reason?: string | null;
}

/** Response of PUT /inquiries/{inquiry}/suppliers/{supplier}/pricing. */
export interface SavePricingResponse {
  message?: string;
  inquiry_supplier: InquirySupplier;
  supplier_id: number;
  quote: SupplierPricing;
  inquiry: Inquiry;
}

export interface RejectAllPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

export type InquiryListResponse = PaginatedResponse<Inquiry>;

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  supplier_assignment: "تعیین تامین‌کننده",
  pricing: "قیمت‌گذاری",
  review: "تایید قیمت",
  approved: "تایید شده",
  rejected: "رد شده",
  cancelled: "لغو شده",
  expired: "منقضی",
};

export const INQUIRY_SUPPLIER_STATUS_LABELS: Record<InquirySupplierStatus, string> = {
  assigned: "تخصیص شده",
  pricing_submitted: "قیمت ثبت شده",
  approved: "تایید شده",
  rejected: "رد شده",
};

export interface InquiryStepDefinition {
  key: InquiryStepKey;
  title: string;
  description: string;
  actionLabel: string;
}

export const INQUIRY_STEPS: InquiryStepDefinition[] = [
  {
    key: "assign_suppliers",
    title: "تعیین تامین‌کننده",
    description: "تعیین کردن تامین‌کننده‌های کالا توسط مدیر تامین",
    actionLabel: "باز کردن",
  },
  {
    key: "pricing",
    title: "تعیین قیمت کالا",
    description: "دریافت قیمت کالا از تامین‌کننده‌ها",
    actionLabel: "نمایش",
  },
  {
    key: "approval",
    title: "تایید قیمت کالا",
    description: "تایید قیمت کالا توسط مدیر تامین",
    actionLabel: "باز کردن",
  },
];

/** Route segment of each checklist step under /dashboard/inquiries/{id}. */
export const INQUIRY_STEP_ROUTES: Record<InquiryStepKey, string> = {
  assign_suppliers: "suppliers",
  pricing: "pricing",
  approval: "review",
};

/**
 * Fallback used only when the backend omits `checklist` (defensive — the
 * backend now computes it on every payload; the frontend does not derive it).
 */
export const EMPTY_CHECKLIST: InquiryChecklist = {
  total: 3,
  done: 0,
  steps: INQUIRY_STEPS.map((s) => ({
    key: s.key,
    done: false,
    status: "pending",
  })),
};