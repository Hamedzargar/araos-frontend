// features/supply-orders/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
} from "@/features/data-table/types";
import type { SupplierBankAccount } from "@/features/suppliers/types/supplier.types";

export type SupplyOrderStatus = "draft" | "ordered" | "delivered" | "cancelled";

/** Derived workflow status for the listing/show badge (not the lifecycle). */
export type SupplyOrderOverallStatus =
  | "awaiting_design"
  | "awaiting_supplier_design"
  | "awaiting_finance"
  | "buying"
  | "finance_rejected"
  | "buying_rejected"
  | "payment_request_rejected"
  | "awaiting_delivery_date"
  | "awaiting_warehouse_delivery"
  | "delivery_rejected"
  | "awaiting_warehouse_approval"
  | "warehouse_decision"
  | "warehouse_rejected"
  | "awaiting_invoice_upload"
  | "awaiting_final_settlement"
  | "completed"
  | "cancelled";

export const SUPPLY_ORDER_OVERALL_STATUS_LABELS: Record<
  SupplyOrderOverallStatus,
  string
> = {
  awaiting_design: "در انتظار دیزاین",
  awaiting_supplier_design: "در انتظار دیزاین",
  awaiting_finance: "در انتظار تایید مالی",
  buying: "در حال خرید",
  finance_rejected: "رد مالی",
  buying_rejected: "رد شده در خرید",
  payment_request_rejected: "درخواست پرداخت رد شده",
  awaiting_delivery_date: "در انتظار اعلام تاریخ تحویل",
  awaiting_warehouse_delivery: "در انتظار تحویل به انبار",
  delivery_rejected: "رد شده در تحویل",
  awaiting_warehouse_approval: "در انتظار تایید انبار",
  warehouse_decision: "نیاز به تصمیم انبار",
  warehouse_rejected: "رد شده در انبار",
  awaiting_invoice_upload: "در انتظار بارگذاری فاکتور",
  awaiting_final_settlement: "در انتظار تسویه نهایی",
  completed: "تکمیل شده",
  cancelled: "لغو شده",
};

export type SupplyOrderStatusTone =
  | "green"
  | "blue"
  | "amber"
  | "red"
  | "gray"
  | "orange"
  | "indigo"
  | "teal"
  | "purple"
  | "sky";

const SUPPLY_ORDER_OVERALL_STATUS_TONES: Record<string, SupplyOrderStatusTone> = {
  pending: "amber",
  awaiting_design: "purple",
  awaiting_supplier_design: "indigo",
  awaiting_feasibility: "amber",
  awaiting_finance_requirement: "amber",
  awaiting_payment_request: "amber",
  awaiting_finance_approval: "amber",
  awaiting_finance: "amber",
  buying: "blue",
  warehouse_decision: "amber",
  awaiting_payment_order: "orange",
  awaiting_payment: "orange",
  awaiting_supplier_approval: "orange",
  awaiting_delivery_date: "sky",
  awaiting_warehouse_receipt: "blue",
  awaiting_warehouse_delivery: "blue",
  awaiting_warehouse_approval: "blue",
  awaiting_invoice_upload: "blue",
  awaiting_final_settlement: "blue",
  ready_to_complete: "teal",
  done: "green",
  completed: "green",
  cancelled: "gray",
  rejected: "red",
  payment_request_rejected: "red",
  finance_rejected: "red",
  buying_rejected: "red",
  delivery_rejected: "red",
  warehouse_rejected: "red",
};

export function supplyOrderOverallStatusTone(
  status: string | null | undefined
): SupplyOrderStatusTone {
  if (!status) return "gray";
  if (status.endsWith("_rejected")) return "red";
  return SUPPLY_ORDER_OVERALL_STATUS_TONES[status] ?? "gray";
}

export function supplyOrderOverallStatusLabel(
  order: Pick<
    SupplyOrder,
    "overall_status" | "overall_status_label" | "status"
  >
): string {
  if (order.overall_status_label) return order.overall_status_label;
  if (order.overall_status) {
    return (
      SUPPLY_ORDER_OVERALL_STATUS_LABELS[
        order.overall_status as SupplyOrderOverallStatus
      ] ?? order.overall_status
    );
  }
  return order.status;
}

/**
 * True while the buying stage is waiting for the design team to upload/approve
 * the needed files (design-first rows). The buying page and its action are
 * blocked until design finishes.
 */
export function supplyOrderAwaitingDesign(
  order: Pick<SupplyOrder, "component" | "overall_status" | "status">
): boolean {
  if (order.status === "cancelled" || order.status === "delivered") return false;
  if (
    order.overall_status === "awaiting_design" ||
    order.overall_status === "awaiting_supplier_design"
  ) {
    return true;
  }
  const component = order.component;
  return Boolean(component?.design_review_needed);
}

/**
 * The status to render: "در انتظار دیزاین" while design is pending, otherwise
 * the normal workflow status (the backend replaces it once design uploads).
 */
export function supplyOrderDisplayStatus(
  order: Pick<
    SupplyOrder,
    "component" | "overall_status" | "overall_status_label" | "status"
  >
): { status: string | null | undefined; label: string } {
  if (supplyOrderAwaitingDesign(order)) {
    return { status: "awaiting_design", label: "در انتظار دیزاین" };
  }
  return {
    status: order.overall_status,
    label: supplyOrderOverallStatusLabel(order),
  };
}

export type DesignSnapshotStatus = "draft" | "approved" | "rejected";

export interface DesignSnapshotPart {
  id: number;
  /** `needs_file` | `custom_design` | `branding` | `brief` */
  part: string;
  component_id?: number | null;
  /** Backend-derived: `not_applicable` parts should be hidden. */
  status?: string | null;
  applicable?: boolean;
  /** Which team acts first for this part. */
  first_touch?: "design" | "supply";
  files?: SupplyOrderFile[];
  description?: string | null;
  approved_at?: string | null;
  supplier_approved_at?: string | null;
  supplier_rejected_at?: string | null;
}

export interface DesignSnapshot {
  id: number;
  version: number;
  status: DesignSnapshotStatus;
  parts: DesignSnapshotPart[];
}

export interface SupplyOrderPaymentOrder {
  id: number;
  supply_order_id: number;
  supply_order_request_id?: number | null;
  amount: number;
  due_date?: string | null;
  method?: string | null;
  method_label?: string | null;
  receipt_media_id?: number | null;
  receipt_url?: string | null;
  cheque_media_id?: number | null;
  cheque_url?: string | null;
  status?: "pending" | "paid" | "cancelled" | "rejected" | string | null;
  status_label?: string | null;
  paid_at?: string | null;
  payment_date?: string | null;
  reference?: string | null;
  bank_snapshot?: string | null;
  notes?: string | null;
  /** True when the acting admin can pay this order (pay permission + pending). */
  can_pay?: boolean;
  /** Set when the supplier approves the paid payment order. */
  supplier_approved_at?: string | null;
  supplier_approved_by?: { id: number; name: string } | number | string | null;
  is_supplier_approved?: boolean;
  /** A rejected order is dead: it cannot be paid or approved again. */
  is_rejected?: boolean;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  rejected_at?: string | null;
  rejected_by?: { id: number; name: string } | number | string | null;
  created_at?: string | null;
}

/** The 5 workflow stages seeded on creation (production-warehouse.md §16.6). */
export type SupplyStageKey =
  | "buying"
  | "warehouse_delivery"
  | "warehouse_approval"
  | "invoice_upload"
  | "final_settlement";

export type SupplyStageStatus = "pending" | "in_progress" | "done" | "rejected";

export interface SupplyOrderStage {
  key: SupplyStageKey | string;
  label: string;
  status: SupplyStageStatus;
  status_label?: string;
  /** Derived status label for the checklist row (preferred over `status_label`). */
  stage_status_label?: string | null;
  /** Optional extra badge (e.g. "مغایرت" on warehouse_approval). */
  badge?: string | null;
  /** Derived sub-state (e.g. `awaiting_supplier_approval`). */
  state?: string | null;
  state_label?: string | null;
  /** Single allowed next action (e.g. `approve_payment`, `approve_invoice`). */
  next_action?: string | null;
  next_action_label?: string | null;
  can_act?: boolean;
  blocked_reason?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  rejected_at?: string | null;
  notes?: string | null;
}

export interface SupplyOrderFile {
  id: number;
  url: string;
  file_name?: string | null;
  title?: string | null;
}

export interface SupplyOrderItemSnapshots {
  files?: SupplyOrderFile[];
  custom_print?: {
    box_dimensions?: string | null;
    box_material?: string | null;
    item_type?: string | null;
  } | null;
  branding?: {
    mockup_url?: string | null;
    width?: number | null;
    height?: number | null;
    description?: string | null;
  } | null;
}

/** A supply order line — an `invoice_item_components` row (shared with design). */
export interface SupplyOrderItem {
  id: number;
  supply_order_id?: number;
  product_id: number;
  product?: {
    id: number;
    name: string;
    sku?: string | null;
    category?: { id: number; name: string } | null;
    category_path?: string | null;
    image?: string | null;
  } | null;
  product_name?: string | null;
  quantity: number;
  ordered_quantity?: number;
  delivered_quantity: number;
  /** Which team acts first for this line. */
  first_touch?: "design" | "supply";
  // Specs grid (production-warehouse.md §16.4b)
  net_need?: number | null;
  claimed_price?: number | null;
  lead_time_normal?: number | null;
  lead_time_vip?: number | null;
  delivery_date?: string | null;
  customer_payment_status?: "approved" | "pending" | null;
  is_bom?: boolean;
  is_branding?: boolean;
  is_custom_print?: boolean;
  is_cloud?: boolean;
  kinds?: string[];
  design_sync_needed?: boolean;
  design_review_needed?: boolean;
  supplier_design_approved?: boolean | null;
  supplier_approved?: boolean | null;
  snapshots?: SupplyOrderItemSnapshots | null;
  files?: SupplyOrderFile[];
  rejection_reason_id?: number | null;
  /** Snapshot title saved when the line was rejected. */
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  rejection_context?: string | null;
}

/**
 * Frontend fallback for `net_total`: `claimed_price × ordered_quantity`
 * (falls back to `net_need` when `ordered_quantity` is absent).
 */
export function supplyOrderItemNetTotal(
  item: SupplyOrderItem | null | undefined
): number | null {
  if (!item) return null;
  const quantity = item.ordered_quantity ?? item.net_need;
  if (quantity == null || item.claimed_price == null) return null;
  return quantity * item.claimed_price;
}

export function supplyOrderItemsNetTotal(
  items: SupplyOrderItem[] | null | undefined
): number {
  return (items ?? []).reduce(
    (sum, item) => sum + (supplyOrderItemNetTotal(item) ?? 0),
    0
  );
}

export type SettlementMethod = "cash" | "credit";
export type InvoiceType = "official" | "unofficial";
export type PaymentExecution = "bank_transfer" | "check";

export type FinanceStatus =
  | "pending_requirement"
  | "pending_payment_request"
  | "pending_finance"
  | "pending_payment_orders"
  | "approved"
  | "rejected";

export const FINANCE_STATUS_LABELS: Record<FinanceStatus, string> = {
  pending_requirement: "در انتظار تعیین نیاز",
  pending_payment_request: "در انتظار ثبت درخواست پرداخت",
  pending_finance: "در انتظار تایید مالی",
  pending_payment_orders: "در انتظار دستور پرداخت",
  approved: "تایید شده",
  rejected: "رد شده",
};

export type SupplyRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "not_required";

/** A supplier request: the uploaded invoice + the amount asked for (§16.9). */
export interface SupplyRequest {
  id: number;
  status: SupplyRequestStatus;
  status_label?: string;
  invoice_media_id?: number | null;
  invoice_media?: SupplyOrderFile | null;
  system_amount?: number | null;
  document_amount?: number | null;
  requested_amount?: number | null;
  approval_mode?: "manual" | "automatic";
  created_by?: number | null;
  supplier_bank_account_id?: number | null;
  bank_name?: string | null;
  bank_account_holder?: string | null;
  bank_account_number?: string | null;
  bank_card_number?: string | null;
  bank_sheba_number?: string | null;
  bank_snapshot?: string | null;
  notes?: string | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  created_at?: string;
}

/** A finance payment recorded against a supply order (§16.9). */
export interface SupplyPayment {
  id: number;
  amount: number;
  method: string;
  method_label?: string;
  paid_at?: string | null;
  reference?: string | null;
  bank_snapshot?: string | null;
  notes?: string | null;
  status?: string;
  created_at?: string;
}

/** A supplier rejection logged at a stage (§16.9). */
export interface SupplyRejection {
  id: number;
  stage: string;
  stage_label?: string;
  state?: string;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  notes?: string | null;
  created_at?: string;
}

/** A recorded warehouse delivery (§16.10). */
export interface SupplyDelivery {
  id: number;
  delivered_quantity?: number | null;
  delivered_date?: string | null;
  deliverer_name?: string | null;
  description?: string | null;
  created_at?: string;
}

/** An announced delay (§16.10). */
export interface SupplyDelay {
  id: number;
  reason_id?: number | null;
  reason_title?: string | null;
  description?: string | null;
  announced_date?: string | null;
  system_date?: string | null;
  created_at?: string;
}

/** Warehouse approval outcome (§16.11). */
export type WarehouseStatus = "accepted" | "accepted_with_issues" | "rejected";

/** A missing/scrap record — polymorphic on `source` (§16.12). */
export interface SupplyScrap {
  id: number;
  /** Full class name, e.g. `App\Models\SupplyOrder` | `App\Models\ProductionBatch`. */
  source_type: string;
  source_id: number;
  product_id: number;
  product?: { id: number; name: string } | null;
  unit_id?: number | null;
  quantity: number;
  type: "missing" | "scrap";
  type_label?: string;
  reason?: string | null;
  created_by?: number | null;
  created_at?: string;
}

export interface SupplyOrder {
  id: number;
  supplier_id: number;
  supplier?: {
    id: number;
    name: string;
    legal_name?: string | null;
    national_id?: string | null;
    economic_code?: string | null;
    is_profile_completed?: boolean;
    account_holder?: string | null;
    account_number?: string | null;
    card_number?: string | null;
    sheba_number?: string | null;
    bank_accounts?: SupplierBankAccount[];
    default_bank_account?: SupplierBankAccount | null;
  } | null;
  supplier_name?: string | null;
  warehouse_id: number | null;
  warehouse?: { id: number; name: string } | null;
  warehouse_name?: string | null;
  invoice_id?: number | null;
  design_snapshot_id?: number | null;
  design_snapshot?: DesignSnapshot | null;
  status: SupplyOrderStatus;
  status_label?: string | null;
  /** Derived workflow status for the badge (not the lifecycle). */
  overall_status?: SupplyOrderOverallStatus | string | null;
  overall_status_label?: string | null;
  /** Current workflow stage key (list row). */
  current_stage?: string | null;
  /** Current workflow stage sub-state (list row). */
  current_stage_state?: string | null;
  ordered_at?: string | null;
  delivered_at?: string | null;
  /** The order's single component (orders are per product, §16.9). */
  component?: SupplyOrderItem | null;
  items_count?: number;
  /** Distinct product names (list row, production-warehouse.md §16.4b). */
  products?: string[];
  /** Σ `ordered_quantity` (list row). */
  total_quantity?: number;
  stages?: SupplyOrderStage[];
  stages_progress?: { done: number; total: number };
  // Supplier request & finance (production-warehouse.md §16.9)
  supplier_accepted_at?: string | null;
  system_amount?: number | null;
  document_amount?: number | null;
  paid_amount?: number | null;
  /** Latest request. */
  request?: SupplyRequest | null;
  requests?: SupplyRequest[];
  payments?: SupplyPayment[];
  payment_orders?: SupplyOrderPaymentOrder[];
  paid_order_amount?: number | null;
  /** Sum of all active (non-cancelled) payment orders across requests. */
  total_payable_amount?: number | null;
  /** Sum of pending payment orders (still to pay). */
  unpaid_amount?: number | null;
  rejections?: SupplyRejection[];
  // Finance gate (supply-order-finance.md)
  requires_finance_approval?: boolean | null;
  finance_status?: FinanceStatus | null;
  finance_status_label?: string | null;
  finance_requirement_set_at?: string | null;
  finance_requirement_set_by?: { id: number; name: string } | null;
  finance_approved_at?: string | null;
  finance_approved_by?: { id: number; name: string } | null;
  // Warehouse delivery (production-warehouse.md §16.10)
  /** `ordered_at + supplier lead time`. */
  expected_date?: string | null;
  /** Supplier-announced delivery date (promise, not the actual receipt). */
  promised_delivery_date?: string | null;
  /** Supplier-announced deliverer name. */
  deliverer_name?: string | null;
  /** Optional delivery description. */
  delivery_description?: string | null;
  is_overdue?: boolean;
  /** Flagged when this order is part of an operation delay (flow 26). */
  is_delayed?: boolean;
  /** True when the warehouse receipt had discrepancies (issues/rejected). */
  has_discrepancy?: boolean;
  /** True for same-supplier complementary orders (zero amounts, no finance). */
  is_free?: boolean;
  /** Invoice cancellation flagged this order for admin cancellation (flow 27). */
  can_be_cancelled?: boolean;
  cancellation_requested_at?: string | null;
  /** Parent invoice is frozen (cancelled or pending cancellation). */
  invoice_frozen?: boolean;
  cancellation_pending?: boolean;
  /** normal | delayed | complementary — operation-delay label (flow 26). */
  label?: "normal" | "delayed" | "complementary";
  label_label?: string;
  deliveries?: SupplyDelivery[];
  delays?: SupplyDelay[];
  // Warehouse approval (production-warehouse.md §16.11)
  warehouse_status?: WarehouseStatus | null;
  warehouse_status_label?: string | null;
  accepted_quantity?: number | null;
  missing_quantity?: number | null;
  damaged_quantity?: number | null;
  warehouse_approved_at?: string | null;
  /** Jalali datetime the issue may be decided after (`now + warehouse_buffer_days`). */
  decide_after?: string | null;
  scraps?: SupplyScrap[];
  // Settlement & credit (production-warehouse.md §16.7)
  settlement_method?: SettlementMethod | null;
  invoice_type?: InvoiceType | null;
  net_total?: number | null;
  tax_amount?: number | null;
  final_amount?: number | null;
  requested_amount?: number | null;
  payment_execution?: PaymentExecution | null;
  bank_account?: string | null;
  check_beneficiary?: string | null;
  check_national_id?: string | null;
  check_due_date?: string | null;
  check_description?: string | null;
  invoice_media_id?: number | null;
  invoice_media?: SupplyOrderFile | null;
  /** Set when the supplier approves the uploaded invoice (credit flow). */
  supplier_invoice_approved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupplyOrderQueryParams extends DataTableQueryParams {
  status?: SupplyOrderStatus;
  supplier_id?: number;
  warehouse_id?: number;
  invoice_id?: number;
  stage?: SupplyStageKey;
  stage_status?: SupplyStageStatus;
  awaiting_warehouse_approval?: 1;
  /** Filter by operation-delay label. */
  label?: "normal" | "delayed" | "complementary";
  /** Derived workflow status; comma-separated values are OR-ed. */
  overall_status?: string;
  warehouse_status?: WarehouseStatus;
  finance_status?: FinanceStatus;
  request_status?: SupplyRequestStatus;
  payment_order_status?: "pending" | "paid" | "rejected" | "cancelled";
}

/** Cartable metrics (production-warehouse.md §16.4b). */
export interface SupplyOrderMetrics {
  new: number;
  in_progress: number;
  awaiting_supplier: number;
  awaiting_warehouse_approval: number;
  completed: number;
  all?: number;
  pending?: number;
  awaiting_design?: number;
  awaiting_warehouse_receipt?: number;
  cancelled?: number;
}

export interface SupplyOrderListResponse
  extends PaginatedResponse<SupplyOrder> {
  meta?: PaginationMeta & { metrics?: SupplyOrderMetrics };
}

/** Warehouse incoming queue filter (flows/21-supply-orders.md §5.2). */
export type WarehouseIncomingStatus =
  | "all"
  | "incoming"
  | "accepted"
  | "accepted_with_issues"
  | "rejected";

export interface WarehouseIncomingQueryParams extends DataTableQueryParams {
  warehouse_status?: WarehouseIncomingStatus;
  warehouse_id?: number;
  supplier_id?: number;
}

export interface WarehouseIncomingMetrics {
  all: number;
  incoming: number;
  accepted: number;
  accepted_with_issues: number;
  rejected: number;
}

export interface WarehouseIncomingListResponse
  extends PaginatedResponse<SupplyOrder> {
  meta?: PaginationMeta & {
    warehouse_status?: WarehouseIncomingStatus;
    metrics?: WarehouseIncomingMetrics;
  };
}

export interface SupplyOrderItemPayload {
  product_id: number;
  quantity: number;
}

export interface CreateSupplyOrderPayload {
  supplier_id: number;
  warehouse_id?: number;
  items: SupplyOrderItemPayload[];
}

/** Omit `items` for a full delivery; send per-item quantities for a partial one. */
export interface DeliverSupplyOrderPayload {
  items?: { id: number; delivered_quantity: number }[];
}

/** Body of the two supplier-approval steps (production-warehouse.md §16.5). */
export interface ComponentApprovalPayload {
  approved: boolean;
  rejection_reason_id?: number | null;
  notes?: string | null;
}

/** Body of `PUT /admin/supply-orders/{id}` — settlement & credit (§16.7). */
export interface SettlementPayload {
  settlement_method?: SettlementMethod;
  invoice_type?: InvoiceType;
  net_total?: number;
  tax_amount?: number;
  final_amount?: number;
  document_amount?: number;
  requested_amount?: number;
  payment_execution?: PaymentExecution;
  bank_account?: string;
  check_beneficiary?: string;
  check_national_id?: string;
  check_due_date?: string;
  check_description?: string;
  invoice_media_id?: number;
}

/** Body of `POST /admin/supply-orders/{id}/stages/{stage}` (§16.6). */
export interface StageUpdatePayload {
  status: SupplyStageStatus;
  notes?: string | null;
}

/** Bank selection for payment requests: a saved account id or plain-text snapshot. */
export interface BankSelectionPayload {
  supplier_bank_account_id?: number | null;
  bank_name?: string | null;
  bank_account_holder?: string | null;
  bank_account_number?: string | null;
  bank_card_number?: string | null;
  bank_sheba_number?: string | null;
}

/** Body of `POST /admin/supply-orders/{id}/requests` (§16.9 legacy). */
export interface SupplyRequestPayload extends BankSelectionPayload {
  invoice_media_id: number;
  document_amount: number;
  requested_amount: number;
  notes?: string | null;
}

/** Body of `PATCH /admin/supply-orders/{id}/payment-requirement`. */
export interface PaymentRequirementPayload {
  requires_finance_approval: boolean;
}

/** Body of `POST /admin/supply-orders/{id}/payment-requests`. */
export interface PaymentRequestPayload extends BankSelectionPayload {
  receipt_media_id?: number | null;
  document_amount?: number | null;
  requested_amount?: number | null;
}

/** Body of `POST /admin/supply-orders/{id}/delayed-receipt` (flow 26). */
export interface DelayedReceiptPayload extends BankSelectionPayload {
  receipt_media_id: number;
  document_amount: number;
  requested_amount?: number | null;
}

/** Body of `PUT /admin/supply-orders/{id}/payment-requests/{request}/receipt`. */
export interface PaymentRequestReceiptPayload extends BankSelectionPayload {
  receipt_media_id: number;
  document_amount: number;
}

/** Body of `POST /admin/supply-orders/{id}/payments` (§16.9). */
export interface SupplyPaymentPayload {
  amount: number;
  method: string;
  paid_at?: string | null;
  reference?: string | null;
  bank_snapshot?: string | null;
  notes?: string | null;
}

/** Body of `POST /admin/supply-orders/{id}/stages/{stage}/reject` (flow 21 §4.2). */
export interface StageRejectPayload {
  rejection_reason_id: number;
  notes?: string | null;
}

/** Body of `POST .../{id}/payment-orders/{paymentOrder}/reject` (supplier rejection). */
export interface PaymentOrderRejectPayload {
  rejection_reason_id: number;
  rejection_notes?: string | null;
}

/** Body of `POST /admin/supply-orders/{id}/delivery-date` (§16.10). */
export interface DeliveryDatePayload {
  promised_delivery_date: string;
  deliverer_name: string;
  delivery_description?: string | null;
}

/** Body of `POST /admin/supply-orders/{id}/delay` (§16.10). */
export interface DelayPayload {
  reason_id: number;
  description?: string | null;
  announced_date: string;
}

/** Body of `POST /admin/supply-orders/{id}/warehouse-approve` (§16.11). */
export interface WarehouseApprovePayload {
  status: WarehouseStatus;
  delivered_quantity?: number | null;
  accepted_quantity?: number | null;
  missing_quantity?: number | null;
  damaged_quantity?: number | null;
  rejection_reason_id?: number | null;
  notes?: string | null;
}

/** Body of `POST /admin/supply-orders/{id}/decide-issue` (§16.11). */
export interface DecideIssuePayload {
  action: "split" | "resource";
  supplier_id: number;
  expected_date: string;
}
