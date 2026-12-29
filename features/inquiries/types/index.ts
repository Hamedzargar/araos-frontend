// features/inquiries/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
} from "@/features/data-table/types";
import type { Product } from "@/features/products/types/product.types";
import type { RejectionReason } from "@/features/approval-requests/types/approval-request.types";

export type { RejectionReason };

/**
 * Inquiry-level state machine. Each value maps to the active checklist step:
 *   supplier_assignment → step 1 (تعیین تامین‌کننده)
 *   pricing             → step 2 (قیمت‌گذاری کالا)
 *   pending             → a completed step was reopened; re-confirmation required
 *   review              → step 3 (تایید قیمت کالا)
 *   approved / rejected → terminal states
 *
 * `pending` is an active (non-terminal) attention state, distinct from the
 * step-level `pending` checklist status (which means "not reached yet").
 */
export type InquiryStatus =
  | "supplier_assignment"
  | "pricing"
  | "pending"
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
  /** Whether the acting admin can open/act this step. */
  can_act?: boolean;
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
  /** Dollar value of the quote (calculation source for sale-side pricing). */
  offered_price_dollar?: number | null;
  /** The supplier's last quoted price before the current quote (null if none). */
  previous_price?: number | null;
  unit_of_measure_id?: number | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  lead_time_ranges?: LeadTimeRange[];
  price_ttl?: string | null;
  notes?: string | null;
  not_suppliable_reason?: string | null;
}

/** One snapshot of a supplier's quote for a product (suppliers flow §7.1). */
export interface SupplierQuoteHistory {
  id: number;
  inquiry_id: number;
  inquiry?: { id: number; request_code?: string | null } | null;
  product_id: number;
  supplier_id: number;
  supplier?: { id: number; name: string } | null;
  can_supply: boolean;
  offered_price?: number | null;
  offered_price_dollar?: number | null;
  unit_of_measure_id?: number | null;
  unit_of_measure?: { id: number; name: string; symbol?: string } | null;
  lead_time_ranges?: LeadTimeRange[];
  price_ttl?: string | null;
  notes?: string | null;
  not_suppliable_reason?: string | null;
  submitted_at?: string | null;
  created_by?: { id: number; name: string } | null;
  created_at?: string;
}

export interface SupplierQuoteHistoryResponse {
  data: SupplierQuoteHistory[];
  meta?: PaginationMeta & {
    supplier?: { id: number; name: string } | null;
    product?: { id: number; name: string } | null;
  };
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
  assigned_admin?: { id: number; full_name: string } | null;
  pricing?: SupplierPricing | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  submitted_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

/** Latest stage 1/2 activity for an inquiry (inquiries flow §2.1). */
export interface InquiryLastActivity {
  code: "supplier_added" | "quote_submitted" | "quote_updated" | string;
  message: string;
  /** Jalali datetime (`1405/09/05 10:30`). */
  at: string;
}

export interface Inquiry {
  id: number;
  request_code?: string | null;
  product_id: number;
  product?: Product | null;
  status: InquiryStatus;
  /** Backend-computed checklist (done/total + per-step status). */
  checklist?: InquiryChecklist;
  /** Sale-side pricing (sale team). Dollar is derived from the rial input. */
  sale_price_rial?: number | null;
  sale_price_dollar?: number | null;
  sale_price_set_at?: string | null;
  currency?: string | null;
  notes?: string | null;
  submitted_at?: string | null;
  /** Inquiry-scoped rejection (mirrored onto each supplier entry). */
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  inquiry_suppliers?: InquirySupplier[];
  /** Latest stage 1/2 activity, or null when nothing has happened yet. */
  last_activity?: InquiryLastActivity | null;
  created_at?: string;
  updated_at?: string;
}

/** Entry of the supplier bank (approved + active suppliers with rating/assigned admin). */
export interface SupplierBankEntry {
  id: number;
  name: string;
  rating?: number | null;
  is_printed_only?: boolean;
  assigned_admin?: { id: number; full_name: string } | null;
  /** Legacy field kept as a fallback for older payloads. */
  specialist?: { id: number; full_name: string } | null;
}

export interface InquiryQueryParams extends DataTableQueryParams {
  status?: InquiryStatus;
  product_id?: number;
  /** Filters to inquiries for products used in this bundle (derived from BOM). */
  bundle_id?: number;
  supplier_id?: number;
  sort_by?: "id" | "created_at" | "status";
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

// sady: آمار تعداد درخواست‌ها به تفکیک وضعیت برای کارت‌های صفحه
export type InquiryStats = Record<InquiryStatus, number> & { total: number };

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  supplier_assignment: "تخصیص تأمین‌کننده",
  // sady: تغییر نام وضعیت‌های pricing و review
  pricing: "در انتظار قیمت تامین",
  pending: "نیازمند اقدام",
  review: "در انتظار تایید قیمت",
  approved: "تأییدشده",
  rejected: "ردشده",
  cancelled: "لغوشده",
  expired: "منقضی",
};

/** Terminal states — no further action is possible. */
export const TERMINAL_INQUIRY_STATUSES: InquiryStatus[] = [
  "approved",
  "rejected",
  "cancelled",
  "expired",
];

/** Active (in-progress) states, including the `pending` attention state. */
export function isActiveInquiryStatus(status: InquiryStatus): boolean {
  return !TERMINAL_INQUIRY_STATUSES.includes(status);
}

/** Statuses in which the selected supplier may be approved (step 3). */
export const APPROVABLE_INQUIRY_STATUSES: InquiryStatus[] = [
  "pricing",
  "review",
  "pending",
  "approved",
];

/** Statuses in which every supplier may be rejected (step 3). */
export const REJECTABLE_INQUIRY_STATUSES: InquiryStatus[] = [
  "review",
  "pending",
  "approved",
];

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
    can_act: true,
  })),
};

/**
 * A supplier is "declined" when it cannot supply the item. The backend merges
 * `inquiries_enabled` and `can_supply` into one concept, so either flag being
 * false means declined (declined suppliers still report `pricing_submitted`).
 */
export function isSupplierDeclined(supplier: InquirySupplier): boolean {
  return (
    supplier.inquiries_enabled === false || supplier.pricing?.can_supply === false
  );
}

/** A supplier is resolved once it has answered: a quote or an explicit decline. */
export function isSupplierResolved(supplier: InquirySupplier): boolean {
  return (
    supplier.status === "pricing_submitted" ||
    supplier.status === "approved" ||
    isSupplierDeclined(supplier)
  );
}

/** A supplier can actually supply: enabled and answered `can_supply: true`. */
export function canSupplierSupply(supplier: InquirySupplier): boolean {
  return (
    supplier.inquiries_enabled !== false && supplier.pricing?.can_supply === true
  );
}

/**
 * A supplier may be approved only when it is linked, enabled, can supply and
 * carries a valid price — otherwise the approve endpoint 500s.
 */
export function isSupplierApprovable(supplier: InquirySupplier): boolean {
  return (
    canSupplierSupply(supplier) &&
    supplier.pricing?.offered_price != null &&
    String(supplier.pricing.offered_price).trim() !== ""
  );
}

/**
 * Step 2 (pricing) is complete only when every assigned supplier is resolved
 * AND at least one of them can supply. A single quote is not enough.
 */
export function isPricingStepComplete(suppliers: InquirySupplier[]): boolean {
  return (
    suppliers.length > 0 &&
    suppliers.every(isSupplierResolved) &&
    suppliers.some(canSupplierSupply)
  );
}