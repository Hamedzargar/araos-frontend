// features/supply-order-finance/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type SupplyPaymentRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "not_required";

export type SupplyPaymentOrderStatus =
  | "pending"
  | "paid"
  | "cancelled"
  | "rejected";

export type SupplyPaymentMethod = "bank_transfer" | "check";

export interface SupplyPaymentMismatchType {
  value: string;
  label: string;
}

export const SUPPLY_PAYMENT_REQUEST_STATUS_LABELS: Record<
  SupplyPaymentRequestStatus,
  string
> = {
  pending: "در انتظار تایید",
  approved: "تایید شده",
  rejected: "رد شده",
  not_required: "تایید خودکار",
};

export const SUPPLY_PAYMENT_METHOD_LABELS: Record<
  SupplyPaymentMethod,
  string
> = {
  bank_transfer: "انتقال بانکی",
  check: "چک صیادی",
};

export const SUPPLY_PAYMENT_ORDER_STATUS_LABELS: Record<
  SupplyPaymentOrderStatus,
  string
> = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت شده",
  cancelled: "لغو شده",
  rejected: "رد تامین",
};

export function supplyPaymentOrderStatusTone(
  status?: string | null
): "green" | "amber" | "red" | "gray" {
  if (status === "paid") return "green";
  if (status === "pending") return "amber";
  if (status === "rejected") return "red";
  return "gray";
}

export interface SupplyPaymentRequestSupplier {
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
  bank_accounts?: {
    id: number;
    bank_name: string;
    account_holder: string;
    account_number: string;
    card_number: string;
    sheba_number: string;
    is_default: boolean;
  }[];
  default_bank_account?: {
    id: number;
    bank_name: string;
    account_holder: string;
    account_number: string;
    card_number: string;
    sheba_number: string;
    is_default: boolean;
  } | null;
}

export interface SupplyPaymentRequestOrder {
  id: number;
  invoice_number?: string | null;
  invoice_type?: string | null;
  invoice_type_label?: string | null;
  settlement_method?: "cash" | "credit" | null;
  finance_status?: string | null;
  net_total?: number | null;
  tax_amount?: number | null;
  final_amount?: number | null;
  payment_execution?: string | null;
  payment_execution_label?: string | null;
  delivery_date?: string | null;
  lead_time_normal?: number | null;
  net_need?: number | null;
  ordered_quantity?: number | null;
  claimed_price?: number | null;
  reference_invoice_number?: string | null;
  reference_invoice_amount?: number | null;
  product?: {
    id: number;
    name: string;
    sku?: string | null;
  } | null;
  invoice_media?: {
    id: number;
    url: string;
    file_name?: string | null;
  } | null;
  /** Parent invoice is frozen (cancelled or pending cancellation). */
  invoice_frozen?: boolean;
  cancellation_pending?: boolean;
}

export interface SupplyPaymentOrder {
  id: number;
  supply_order_id: number;
  supply_order_request_id: number;
  amount: number;
  due_date: string;
  method: SupplyPaymentMethod | string;
  method_label?: string;
  status: SupplyPaymentOrderStatus;
  status_label: string;
  paid_at?: string | null;
  payment_date?: string | null;
  reference?: string | null;
  notes?: string | null;
  receipt_media_id?: number | null;
  receipt_url?: string | null;
  cheque_media_id?: number | null;
  cheque_url?: string | null;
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
  created_at?: string;
  supply_order?: {
    id: number;
    invoice_number?: string | null;
    product?: { id: number; name: string; sku?: string | null } | null;
    supplier?: { id: number; name: string } | null;
    /** Parent invoice is frozen (cancelled or pending cancellation). */
    invoice_frozen?: boolean;
    cancellation_pending?: boolean;
  } | null;
  supplier?: { id: number; name: string } | null;
}

export interface SupplyPaymentRequestPayment {
  id: number;
  amount: number;
  method: string;
  method_label?: string;
  paid_at?: string | null;
  reference?: string | null;
  receipt_url?: string | null;
  created_at?: string;
}

export interface SupplyPaymentRequest {
  id: number;
  status: SupplyPaymentRequestStatus;
  status_label: string;
  approval_mode?: "manual" | "automatic";
  settlement_method?: "cash" | "credit" | null;
  system_amount?: number | null;
  document_amount?: number | null;
  requested_amount?: number | null;
  paid_amount?: number | null;
  remaining_amount?: number | null;
  payment_orders_total?: number | null;
  payment_orders_count?: number | null;
  latest_payment_order_status?: SupplyPaymentOrderStatus | string | null;
  latest_payment_order_status_label?: string | null;
  has_mismatch?: boolean;
  /** Stored once on the request (supply-order-finance.md §4.5). */
  mismatch_type?: string | null;
  mismatch_type_label?: string | null;
  mismatch_types?: SupplyPaymentMismatchType[];
  can_create_payment_orders?: boolean;
  /** Request is `pending` and has no active payment order. */
  can_reject?: boolean;
  supplier_bank_account_id?: number | null;
  bank_name?: string | null;
  bank_snapshot?: string | null;
  created_at: string;
  supplier?: SupplyPaymentRequestSupplier | null;
  supply_order?: SupplyPaymentRequestOrder | null;
  payment_orders?: SupplyPaymentOrder[];
  payments?: SupplyPaymentRequestPayment[];
  invoice_media?: {
    id: number;
    url: string;
    file_name?: string | null;
  } | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
}

export interface SupplyPaymentRequestMetrics {
  pending: number;
  pending_amount: number;
  approved: number;
  approved_amount: number;
  rejected: number;
  rejected_amount: number;
  not_required: number;
  not_required_amount: number;
  total: number;
  total_system_amount: number;
  total_requested_amount: number;
  payment_orders_count: number;
  payment_orders_amount: number;
  mismatch: number;
  mismatch_amount: number;
}

export interface SupplyPaymentOrderMetrics {
  pending: number;
  pending_amount: number;
  paid: number;
  paid_amount: number;
  cancelled: number;
  cancelled_amount: number;
  total: number;
  total_amount: number;
}

export interface SupplyPaymentOrderQueryParams extends DataTableQueryParams {
  status?: SupplyPaymentOrderStatus;
  supply_order_id?: number;
  supply_order_request_id?: number;
  supplier_id?: number;
  due_from?: string;
  due_to?: string;
}

export interface SupplyPaymentRequestQueryParams extends DataTableQueryParams {
  status?: SupplyPaymentRequestStatus;
  finance_status?: string;
  supplier_id?: number;
  supply_order_id?: number;
}

export interface CreatePaymentOrderItem {
  amount: number;
  due_date: string;
  method: SupplyPaymentMethod;
  notes?: string | null;
}

export interface CreatePaymentOrdersPayload {
  /** Sent once on the first payment-order creation when the request has a mismatch. */
  mismatch_type?: string | null;
  orders: CreatePaymentOrderItem[];
}

export interface PayPaymentOrderPayload {
  method?: SupplyPaymentMethod;
  payment_date?: string | null;
  reference?: string | null;
  receipt_media_id?: number | null;
  cheque_media_id?: number | null;
}

export interface LateReceiptPayload {
  receipt_media_id: number;
  document_amount: number;
  supplier_bank_account_id?: number | null;
  bank_name?: string | null;
  bank_account_holder?: string | null;
  bank_account_number?: string | null;
  bank_card_number?: string | null;
  bank_sheba_number?: string | null;
}

/** Body of `POST /admin/finance/supply-order-payment-requests/{request}/reject`. */
export interface RejectPaymentRequestPayload {
  rejection_reason_id: number;
  rejection_notes?: string | null;
}
