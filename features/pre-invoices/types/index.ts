// features/pre-invoices/types/index.ts
import type { EnumOption } from "@/lib/enums";
import type { BundleType } from "@/features/bundles/types/bundle.types";
import type { CustomerAddress } from "@/features/customers/types";
import type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
} from "@/features/data-table/types";

export type DeliveryMethod = "ship_to_address" | "customer_pickup";
export type DeliveryMode = "consolidated" | "split";
export type DeliveryTiming = "normal" | "vip";
export type SaleMethod = string;

/** One configured sale method row (`GET /admin/pre-invoices/sale-methods`). */
export interface SaleMethodOption {
  key: string;
  label: string;
  rate: number;
}
export type PaymentMode = "full" | "advance";
export type InvoiceDelayCause = "supply" | "warehouse" | "production";
export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "check"
  | "wallet"
  | "coupon"
  | "credit"
  | "undetermined";
export type PaymentRole = "advance" | "settlement";
export type SelectionType = "alternative" | "custom_design" | "branding";

export type InvoiceStatus =
  | "pre_invoice"
  | "finance_approved"
  | "supply"
  | "production"
  | "ready_for_delivery"
  | "completed"
  | "cancelled";

/** sady: رنگ بج مرحله کارت سفارش/فاکتور؛ «آماده تحویل» همیشه سبز */
export function invoiceStageTone(
  stage?: string | null
): "green" | "amber" | "red" | "gray" | "blue" {
  switch (stage) {
    case "ready_for_delivery":
    case "completed":
      return "green";
    case "cancelled":
    case "payment_rejected":
      return "red";
    case "finance_approved":
    case "supply":
    case "production":
      return "blue";
    case "pre_invoice":
    case "customer_approved":
    case "receipt_registered":
      return "amber";
    default:
      return "gray";
  }
}

/** sady: رنگ بج وضعیت فاکتور/سفارش؛ «آماده تحویل» همیشه سبز */
export function invoiceStatusTone(
  status?: string | null
): "green" | "amber" | "red" | "gray" | "blue" {
  switch (status) {
    case "completed":
    case "ready_for_delivery":
      return "green";
    case "cancelled":
      return "red";
    case "pre_invoice":
      return "amber";
    case "finance_approved":
      return "blue";
    default:
      return "gray";
  }
}

export const DELIVERY_METHODS: readonly EnumOption<DeliveryMethod>[] = [
  { value: "ship_to_address", label: "ارسال به آدرس" },
  { value: "customer_pickup", label: "تحویل حضوری" },
];

export const DELIVERY_MODES: readonly EnumOption<DeliveryMode>[] = [
  { value: "consolidated", label: "یکجا" },
  { value: "split", label: "تفکیکی" },
];

export const DELIVERY_TIMINGS: readonly EnumOption<DeliveryTiming>[] = [
  { value: "normal", label: "عادی" },
  { value: "vip", label: "ویژه" },
];

export const PAYMENT_MODES: readonly EnumOption<PaymentMode>[] = [
  { value: "full", label: "پرداخت کامل" },
  { value: "advance", label: "علی‌الحساب" },
];

export const PAYMENT_METHODS: readonly EnumOption<PaymentMethod>[] = [
  { value: "cash", label: "نقدی" },
  { value: "bank_transfer", label: "انتقال بانکی" },
  { value: "check", label: "چک" },
  { value: "wallet", label: "کیف پول" },
  { value: "coupon", label: "کد تخفیف" },
  { value: "credit", label: "اعتباری" },
  { value: "undetermined", label: "نامشخص" },
];

/** Methods a sales user can add manually (coupons/credits are system-created). */
export const ADDABLE_PAYMENT_METHODS: readonly EnumOption<PaymentMethod>[] =
  PAYMENT_METHODS.filter(
    (option) =>
      option.value !== "coupon" &&
      option.value !== "credit" &&
      option.value !== "undetermined"
  );

export const PAYMENT_ROLES: readonly EnumOption<PaymentRole>[] = [
  { value: "advance", label: "علی‌الحساب" },
  { value: "settlement", label: "تسویه" },
];

export const INVOICE_STATUSES: readonly EnumOption<InvoiceStatus>[] = [
  { value: "pre_invoice", label: "پیش‌فاکتور" },
  { value: "finance_approved", label: "تایید مالی" },
  { value: "supply", label: "تامین" },
  { value: "production", label: "تولید" },
  { value: "ready_for_delivery", label: "آماده تحویل" },
  { value: "completed", label: "تکمیل شده" },
  { value: "cancelled", label: "لغو شده" },
];

/** Stage filter for the control-center + invoices listings (see pre-invoice.md §10.1). */
export type PreInvoiceStage =
  | "all"
  | "customer_approved"
  | "receipt_registered"
  | "payment_rejected"
  | "finance_approved"
  | "ready_for_operations"
  | "supply"
  | "design"
  | "production"
  | "ready_for_delivery"
  | "completed"
  | "cancelled"
  | "expired";

/** Sale-side control-center pills (pre-invoice.md §10.1, `type=pre_invoice`). */
export const PRE_INVOICE_STAGES: readonly EnumOption<PreInvoiceStage>[] = [
  { value: "all", label: "همه" },
  { value: "customer_approved", label: "تایید مشتری" },
  { value: "receipt_registered", label: "ثبت پرداخت" },
  { value: "payment_rejected", label: "پرداخت رد شده" },
  { value: "expired", label: "منقضی شده" },
  { value: "cancelled", label: "لغو شده" },
];

/** Operations-stage pills for the invoices listing (`type=invoice`). */
export const INVOICE_STAGES: readonly EnumOption<PreInvoiceStage>[] = [
  { value: "all", label: "همه" },
  { value: "finance_approved", label: "تایید مالی" },
  { value: "supply", label: "تامین" },
  { value: "design", label: "طراحی" },
  { value: "production", label: "تولید" },
  { value: "ready_for_delivery", label: "آماده تحویل" },
  { value: "completed", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
];

/** Per-stage tallies returned in the list `meta.stages`. */
export type PreInvoiceStageCounts = Partial<Record<PreInvoiceStage, number>>;

/** Settlement filter for the control-center + invoices listings. */
export type SettlementStatus = "all" | "pending" | "settled";

export const SETTLEMENT_STATUSES: readonly EnumOption<SettlementStatus>[] = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار تسویه" },
  { value: "settled", label: "تسویه شده" },
];

/** One row of the pre-invoice detail pipeline checklist. */
export interface PreInvoicePipelineStage {
  key: string;
  label: string;
  state: string;
  state_label?: string | null;
  next_action?: string | null;
  next_action_label?: string | null;
  can_act?: boolean;
  blocked_reason?: string | null;
  /** Payment row only — active (pending/paid) non-coupon, non-credit payments. */
  payments_count?: number;
  /** Settlement row only — unpaid balance (`conversion_base - conversion_paid`). */
  remaining_amount?: number;
}

export interface PreInvoiceStagesProgress {
  done: number;
  total: number;
}

export interface AlternativeSelection {
  bundle_bom_item_id: number;
  product_id: number;
}

export interface CustomDesignSelection {
  bundle_bom_item_id: number;
  needed: boolean;
}

export interface BrandingSelection {
  bundle_branding_id: number;
  needed: boolean;
}

export interface ItemSelections {
  alternatives: AlternativeSelection[];
  custom_design: CustomDesignSelection[];
  branding: BrandingSelection[];
}

/** A cart line as sent to preview (no delivery date yet). */
export interface PreviewItemInput {
  bundle_id: number;
  quantity: number;
  delivery_timing: DeliveryTiming;
  selections: ItemSelections;
}

/** A cart line as sent to create (delivery date required). */
export interface PreInvoiceItemInput extends PreviewItemInput {
  delivery_date: string;
}

export type UnavailableReason = string;

export interface CapacityShortfall {
  product_id: number;
  product_name?: string;
  required: number;
  available: number;
}

export interface PreviewItemResult {
  bundle_id: number;
  quantity: number;
  delivery_timing: DeliveryTiming;
  unit_price: number;
  line_total: number;
  extra_fees_percent?: number | null;
  extra_fees_amount?: number | null;
  required_moq: number;
  below_moq: boolean;
  missing_pricing: boolean;
  exceeds_capacity: boolean;
  capacity_shortfalls: CapacityShortfall[];
  missing_lead_time: boolean;
  missing_process_time: boolean;
  normal_days: number;
  vip_days: number;
  /** Jalali date; null when `over_horizon`. */
  material_ready_date: string | null;
  production_ready_date: string | null;
  earliest_date: string | null;
  over_horizon: boolean;
  /** Human-readable reasons why no date was produced. */
  unavailable_reason: string[];
}

/**
 * Progressive cart totals. Fields fill in as the required inputs become
 * available: `items_subtotal`/`vip_amount`/`discount_amount` as soon as lines
 * exist; the rate dependent fields once `sale_method` is sent.
 */
export interface PreviewTotals {
  items_subtotal: number | null;
  vip_amount: number | null;
  sale_method_amount: number | null;
  tax_amount: number | null;
  discount_amount: number | null;
  extra_fees_amount: number | null;
  total: number | null;
  remaining_after_coupons: number | null;
  wallet_amount: number | null;
  remaining_after_wallet: number | null;
  advance_amount: number | null;
  remaining_amount: number | null;
  complete: boolean;
}

export interface PreviewCoupon {
  id: number;
  code: string;
  amount: number;
}

export interface PreviewRequest {
  items: PreviewItemInput[];
  sale_method?: SaleMethod;
  coupon_codes?: string[];
  wallet_amount?: number;
}

export interface PreviewResponse {
  items: PreviewItemResult[];
  coupons: PreviewCoupon[];
  totals: PreviewTotals;
}


export interface PaymentInput {
  method: PaymentMethod;
  /**
   * Advance pre-payment amount. Omit for a full payment — the server uses the
   * whole `total`. `role` is derived server-side and never sent.
   */
  amount?: number | null;
  /** Required for every payment (all methods); the uploaded media id. */
  receipt_media_id: number | null;
  /** Optional Jalali date the payment was made. */
  payment_date?: string | null;
  /** Optional company account id (see §9.5); the backend resolves `bank_name`. */
  bank_account_id?: string | null;
  bank_name?: string | null;
  check_number?: string | null;
  check_due_date?: string | null;
  transfer_reference?: string | null;
}

/** Body of `POST /admin/pre-invoices/{invoice}/payments` (sales add-payment). */
export interface AddPaymentPayload {
  amount: number;
  method: PaymentMethod;
  /** Required for every payment (all methods); the uploaded media id. */
  receipt_media_id: number | null;
  /** Optional; defaults to `settlement` server-side. */
  role?: PaymentRole;
  /** Optional Jalali date the payment was made. */
  payment_date?: string | null;
  /** Optional company account id (see §9.5). */
  bank_account_id?: string | null;
  bank_name?: string | null;
  check_number?: string | null;
  check_due_date?: string | null;
  transfer_reference?: string | null;
}

/** A company bank account for the payment "destination bank" select (§9.5). */
export interface BankAccount {
  id: string;
  bank: string;
  title: string;
  number: string;
  /** Pre-composed label, e.g. «بانک ملت - حساب شرکت آراهنر». */
  label: string;
}

/** Shared state for the multi-step checkout (persisted across steps/reloads). */
export interface CheckoutDraft {
  code: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddressId: number | null;
  deliveryMode: DeliveryMode;
  /** Per cart line (lineId) Jalali delivery date. */
  deliveryDates: Record<string, string>;
  saleMethod: SaleMethod;
  couponCodes: string[];
  walletMode: "max" | "custom";
  walletAmount: number | null;
  notes: string;
  /** Funnel 3 shop data completed at checkout (empty when already on the customer). */
  legalName: string;
  nationalId: string;
  economicCode: string;
  postalCode: string;
}

/** Method-specific fields shared by the checkout editor and the add-payment form. */
export interface PaymentMethodFields {
  method: PaymentMethod;
  /** Chosen company bank account id (see §9.5). */
  bank_account_id: string | null;
  /** Jalali date the payment was made. */
  payment_date: string;
  check_number: string;
  check_due_date: string;
  transfer_reference: string;
  receipt_media_id: number | null;
  /** Local preview only; never sent (the wire payload uses `receipt_media_id`). */
  receipt_url: string | null;
}

/** Client-side payment held by the checkout editor (exactly one per order). */
export interface PaymentDraft extends PaymentMethodFields {
  /** Advance pre-payment percentage (0–100); ignored for a full payment. */
  percentage: number;
}

export interface CreatePreInvoicePayload {
  pre_invoice_code: string;
  delivery_method: DeliveryMethod;
  delivery_address_id?: number | null;
  delivery_mode: DeliveryMode;
  sale_method: SaleMethod;
  coupon_codes?: string[];
  wallet_amount?: number;
  notes?: string | null;
  /** Funnel 3 shop data completed at checkout. */
  legal_name?: string | null;
  national_id?: string | null;
  economic_code?: string | null;
  postal_code?: string | null;
  items: PreInvoiceItemInput[];
}

/** Bundle suggestion returned by the resolve-lead bridge. */
export interface LeadResolveBundle {
  bundle_id: number;
  name: string;
  quantity: number;
  /** Jalali date (`1405/08/10`). */
  bundle_needed_date?: string | null;
}

export interface ResolvedLead {
  id: number;
  pre_invoice_code: string;
  stage?: string | null;
  stage_label?: string | null;
}

export interface ResolvedCustomer {
  id: number;
  legal_name: string;
  national_id?: string | null;
  economic_code?: string | null;
  trade_name?: string | null;
}

export interface ResolvedCustomerUser {
  id: number;
  full_name?: string | null;
  organizational_unit?: string | null;
  organizational_position?: string | null;
}

export interface ResolveLeadResponse {
  lead: ResolvedLead;
  customer: ResolvedCustomer | null;
  customer_user: ResolvedCustomerUser | null;
  wallet: { balance: number };
  bundles: LeadResolveBundle[];
  already_invoiced: boolean;
}

/** Read-only selection as returned inside a stored invoice item. */
export interface InvoiceSelection {
  id: number;
  type: SelectionType;
  type_label?: string;
  bundle_bom_item_id?: number | null;
  bundle_branding_id?: number | null;
  selected_product_id?: number | null;
  needed?: boolean | null;
}

/** Materialized component of a stored invoice item. */
export interface InvoiceItemComponent {
  id: number;
  product_id: number;
  product?: {
    id: number;
    name: string;
    sku?: string | null;
    category_path?: string | null;
    image?: string | null;
  } | null;
  quantity: number;
  ordered_quantity: number;
  is_bom: boolean;
  is_branding: boolean;
  is_custom_print: boolean;
  is_cloud: boolean;
  kinds: string[];
  design_sync_needed: boolean;
  design_review_needed: boolean;
  design_control_status?: string | null;
  /** Snapshot title saved when the component was rejected. */
  rejection_reason_title?: string | null;
}

export interface InvoiceItem {
  id: number;
  bundle_id: number;
  bundle?: {
    id: number;
    name: string;
    slug?: string;
    bundle_type?: BundleType | null;
    description?: string | null;
    featured_image?: string | null;
  } | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  extra_fees_percent?: number | null;
  extra_fees_amount?: number | null;
  delivery_timing: DeliveryTiming;
  delivery_timing_label?: string;
  /** Jalali date (`1405/08/15`). */
  delivery_date?: string | null;
  components?: InvoiceItemComponent[];
  selections?: InvoiceSelection[];
}

export interface InvoicePayment {
  id: number;
  role: PaymentRole;
  role_label?: string;
  method: PaymentMethod;
  method_label?: string;
  amount: number;
  status?: string;
  status_label?: string;
  source?: string | null;
  source_label?: string | null;
  bank_name?: string | null;
  check_number?: string | null;
  check_due_date?: string | null;
  transfer_reference?: string | null;
  /** Jalali date the payment was made. */
  payment_date?: string | null;
  /** Jalali due date for due/remaining payments. */
  due_date?: string | null;
  notes?: string | null;
  /** Chosen company bank account id (see §9.5). */
  bank_account_id?: string | null;
  /** Finance extras - URL of the payment's receipt file, else null. */
  receipt_url?: string | null;
  /** The uploaded receipt's media id. */
  receipt_media_id?: number | null;
  /** Finance extras — rejection details (set on reject). */
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  rejected_at?: string | null;
  rejected_by?: { id: number; name: string } | null;
  /** Payment decision prerequisite (flow 27). */
  decision_required?: boolean;
  decision_type?: "cheque" | "credit" | string | null;
  allowed_actions?: string[];
  /** Jalali display string; set when the payment is marked paid. */
  paid_at?: string | null;
}

/** Sale-side tracking block returned by the show endpoint (pre-invoice.md §10). */
export interface PreInvoiceTracking {
  sla_uploaded: boolean;
  customer_approved: boolean;
  paid_amount: number;
  credited_amount: number;
  /** Σ paid coupon payments (a discount, excluded from conversion). */
  coupon_discount_amount: number;
  /** `total - coupon_discount_amount`. */
  conversion_base_amount: number;
  conversion_paid_amount: number;
  paid_percent: number;
  threshold_percent: number;
  finance_approved: boolean;
  has_rejected_payment?: boolean;
  has_registered_payment?: boolean;
}

/** Body of `POST /admin/pre-invoices/{invoice}/sla`. */
export interface UploadSlaPayload {
  media_id: number;
}

/** Body of `POST /admin/pre-invoices/{invoice}/cancel`. */
export interface CancelPreInvoicePayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

/** Body of `POST /admin/pre-invoices/{invoice}/status`. */
export interface TransitionPreInvoiceStatusPayload {
  status: InvoiceStatus;
}

export interface PreInvoice {
  id: number;
  pre_invoice_code: string;
  status: InvoiceStatus;
  status_label?: string;
  is_invoice: boolean;
  customer?: { id: number; legal_name: string } | null;
  customer_user?: { id: number; full_name?: string | null } | null;
  delivery_method: DeliveryMethod;
  delivery_mode: DeliveryMode;
  delivery_address?: { id: number; address_name: string } | null;
  sale_method: SaleMethod;
  sale_method_label?: string;
  sale_method_rate?: number;
  payment_mode: PaymentMode;
  items_subtotal: number;
  vip_amount: number;
  sale_method_amount: number;
  tax_amount: number;
  discount_amount: number;
  extra_fees_amount: number;
  total: number;
  advance_amount: number;
  remaining_amount: number;
  notes?: string | null;
  issued_at?: string;
  valid_until?: string | null;
  items: InvoiceItem[];
  payments: InvoicePayment[];
  coupons?: PreviewCoupon[];
  created_by?: number | null;
  created_at?: string;
  updated_at?: string;
  /** Boolean flag — customer approval (set by the sales SLA upload). Not a status. */
  customer_approved?: boolean;
  /** Signed SLA file — set by the sales SLA upload. */
  sla_media_id?: number | null;
  sla_url?: string | null;
  sla_uploaded_at?: string | null;
  /** Cancellation details (set on cancel). */
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  /** Cancellation request state (flow 27). */
  cancellation?: {
    id: number;
    status: string;
    status_label?: string;
    rejection_reason_title?: string | null;
    rejection_notes?: string | null;
  } | null;
  cancellation_status?: string | null;
  cancellation_status_label?: string | null;
  cancellation_pending?: boolean;
  can_request_cancellation?: boolean;
  /** Sale-side tracking block (see pre-invoice.md §10). */
  tracking?: PreInvoiceTracking;
  /** Operation delay badge fields (flow 26). */
  is_delayed?: boolean;
  delayed_delivery_date?: string | null;
  delay_cause?: InvoiceDelayCause | null;
  delay_cause_label?: string | null;
  /** Detail pipeline checklist (9 rows) with derived state/next action. */
  stages?: PreInvoicePipelineStage[];
  stages_progress?: PreInvoiceStagesProgress;
  /** Finance extras — joined bundle names of the items (e.g. «پک یلدا، پک نوروز»). */
  order_name?: string | null;
  /** Finance extras — Σ the invoice's `paid` payments. */
  paid_amount?: number;
  /** Finance extras — `paid_amount / total × 100` (0–100). */
  paid_percent?: number;
  /** Finance extras — the conversion threshold (0–100, default 70). */
  invoice_threshold_percent?: number;
  /** Finance extras — amount of the pending payment awaiting approval, else null. */
  current_payment?: number | null;
  /** Latest credit request (credits.md §5). */
  credit?: PreInvoiceCardCredit | null;
  /** All credit requests for this pre-invoice (when returned by the API). */
  credits?: PreInvoiceCardCredit[];
}

/** A line inside a control-center card (pre-invoice.md §10.1). */
export interface PreInvoiceCardItem {
  id: number;
  /** Derived from the parent invoice: `invoice` when `is_invoice`, else `pre_invoice`. */
  type: "pre_invoice" | "invoice";
  bundle_id: number;
  bundle?: {
    id: number;
    name: string;
    slug?: string;
    bundle_type?: BundleType | null;
    featured_image?: string | null;
    description?: string | null;
  } | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  delivery_timing: DeliveryTiming;
  delivery_timing_label?: string;
  /** Jalali date (`1405/08/15`). */
  delivery_date?: string | null;
}

/** Credit block attached to a pre-invoice card (credits.md §5). */
export interface PreInvoiceCardCredit {
  id: number;
  /** Empty when no credit has been requested yet (`action = "request"`). */
  status?: string | null;
  status_label?: string | null;
  requested_amount?: number | null;
  approved_amount?: number | null;
  due_date?: string | null;
  credit_code?: string | null;
  /** `request` = no credit yet; `view` = a credit exists. */
  action: "request" | "view";
  can_request: boolean;
}

/** One order card in the sale-side control-center list. */
export interface PreInvoiceCard {
  id: number;
  order_number: number;
  pre_invoice_code: string;
  status: InvoiceStatus;
  status_label?: string;
  is_invoice: boolean;
  /** Server-derived furthest stage reached (drives the header pill). */
  stage: string;
  stage_label: string;
  /** Operation delay badge fields (flow 26). */
  is_delayed?: boolean;
  delayed_delivery_date?: string | null;
  delay_cause?: InvoiceDelayCause | null;
  delay_cause_label?: string | null;
  customer_approved: boolean;
  /** Σ the invoice's `paid` payments. */
  paid_amount: number;
  total: number;
  /** `conversion_base_amount - conversion_paid_amount` (same as the payment page). */
  remaining_amount: number;
  expired: boolean;
  /** Operations-phase flags (parallel); drive the supply → production advance. */
  supply_done?: boolean;
  design_done?: boolean;
  /** Jalali datetime (`1405/08/01 13:05`). */
  valid_until?: string | null;
  issued_at?: string | null;
  customer?: { id: number; legal_name: string } | null;
  items: PreInvoiceCardItem[];
  /** Latest credit request for this pre-invoice (credits.md §5). */
  credit?: PreInvoiceCardCredit | null;
  /** Cancellation request state (flow 27). */
  cancellation_status?: string | null;
  cancellation_status_label?: string | null;
  cancellation_pending?: boolean;
  can_request_cancellation?: boolean;
  /** Cancellation/rejection details (set on cancel). */
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  created_by?: number | null;
}

export interface PreInvoiceCardQueryParams extends DataTableQueryParams {
  /** `pre_invoice` | `invoice` | omitted = all (pre-invoice.md §10.1). */
  type?: "pre_invoice" | "invoice";
  stage?: PreInvoiceStage;
  /** Settlement filter (AND with `stage`). */
  settlement_status?: SettlementStatus;
}

/** List response with the per-stage tallies in `meta.stages`. */
export interface PreInvoiceListResponse
  extends PaginatedResponse<PreInvoiceCard> {
  meta?: PaginationMeta & {
    stages?: PreInvoiceStageCounts;
    /** Echoes the `type` filter. */
    type?: "pre_invoice" | "invoice";
  };
}

/**
 * Client-side cart line. Kept in the shop CartProvider until checkout; the
 * `selections` object maps 1:1 to the API `items[].selections` shape.
 */
export interface CartItem {
  lineId: string;
  bundleId: number;
  bundleName: string;
  bundleType?: BundleType | null;
  /** Bundle short description (display only). */
  bundleDescription?: string | null;
  /** Bundle featured image url (display only). */
  bundleImage?: string | null;
  quantity: number;
  deliveryTiming: DeliveryTiming;
  selections: ItemSelections;
  /** Human-readable labels of the chosen options (display only). */
  selectionSummary?: string[];
}

/** Resolved delivery address list source for the checkout address select. */
export type DeliveryAddress = Pick<
  CustomerAddress,
  "id" | "address_name" | "address_detail"
>;

export type { CustomerAddress };
