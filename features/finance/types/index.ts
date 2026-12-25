// features/finance/types/index.ts
import type { EnumOption } from "@/lib/enums";
import type { DataTableQueryParams } from "@/features/data-table/types";
import type { InvoicePayment, PreInvoice } from "@/features/pre-invoices/types";

/** Payment status used by the finance listing filter (see pre-invoice.md §15.1). */
export type FinancePaymentStatus =
  | "pending"
  | "paid"
  | "rejected"
  | "bounced"
  | "overdue"
  | "cancelled";

export const FINANCE_PAYMENT_STATUSES: readonly EnumOption<FinancePaymentStatus>[] =
  [
    { value: "pending", label: "در انتظار" },
    { value: "paid", label: "پرداخت شده" },
    { value: "rejected", label: "رد شده" },
    { value: "bounced", label: "برگشتی" },
    { value: "overdue", label: "معوق" },
    { value: "cancelled", label: "لغو شده" },
  ];

/**
 * One row of the payment-centric finance listing: an order with N payments
 * appears as N rows, each carrying its order context.
 */
export interface FinancePaymentRow {
  /** The payment row id (used by approve/reject). */
  id: number;
  /** The invoice id (same across that order's payment rows). */
  order_number: number;
  pre_invoice_code: string;
  customer: { id: number; legal_name: string } | null;
  /** This payment row's amount. */
  current_payment: number;
  /** The order's total paid (Σ its `paid` payments). */
  total_paid: number;
  status: FinancePaymentStatus;
  status_label: string;
  invoice_status: string;
  invoice_status_label: string;
  created_at: string;
}

export interface FinancePreInvoiceQueryParams extends DataTableQueryParams {
  /** Payment status. */
  status?: FinancePaymentStatus;
  /** Parent invoice status. */
  invoice_status?: string;
}

/**
 * Finance detail: the standard pre-invoice shape plus the finance extras
 * (see pre-invoice.md §15.2). `remaining_amount` here is `total − paid`.
 */
export interface FinancePreInvoiceDetail extends PreInvoice {
  order_name?: string | null;
  customer_approved: boolean;
  paid_amount: number;
  credited_amount: number;
  /** Σ paid coupon payments (a discount, excluded from conversion). */
  coupon_discount_amount: number;
  /** `total - coupon_discount_amount`. */
  conversion_base_amount: number;
  conversion_paid_amount: number;
  paid_percent: number;
  invoice_threshold_percent: number;
  /** Amount of the pending payment awaiting approval, else null. */
  current_payment: number | null;
}

export interface RejectPaymentPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

/** Body of `POST /admin/finance/pre-invoices/{invoice}/reject` (pre-invoice.md §15.4). */
export type RejectInvoicePayload = RejectPaymentPayload;

/** Invoice cancellation request (flow 27). */
export type CancellationRequestStatus = "pending" | "approved" | "rejected";

export interface CancellationRequest {
  id: number;
  status: CancellationRequestStatus;
  status_label?: string;
  invoice_id: number;
  invoice?: {
    id: number;
    pre_invoice_code?: string | null;
    status?: string | null;
    status_label?: string | null;
    total?: number | null;
    customer?: { id: number; legal_name: string } | null;
  } | null;
  requested_by?: { id: number; name: string } | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  cancellation_penalty?: number | null;
  created_at?: string;
}

export interface CancellationRequestQueryParams extends DataTableQueryParams {
  status?: CancellationRequestStatus | "done";
  invoice_id?: number;
}

/** Finance cancellation drawer detail (flow 27 §4). */
export interface CancellationRequestDetailInvoice {
  id: number;
  pre_invoice_code?: string | null;
  number?: string | null;
  status?: string | null;
  status_label?: string | null;
  total: number;
  quantity: number;
  coupon_amount: number;
  credit_amount: number;
  paid_amount: number;
  created_at?: string;
}

export interface CancellationRequestDetailCustomer {
  id: number;
  legal_name: string;
  national_id?: string | null;
  economic_code?: string | null;
  trade_name?: string | null;
  industry?: string | null;
  industry_label?: string | null;
  contact?: {
    full_name?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
}

export interface CancellationRequestRefundPreview {
  paid_amount: number;
  cancellation_penalty: number;
  refund_amount: number;
  formula: string;
  message: string;
}

export interface CancellationRequestDetail {
  id: number;
  status: CancellationRequestStatus;
  status_label?: string;
  invoice_id: number;
  invoice: CancellationRequestDetailInvoice;
  customer: CancellationRequestDetailCustomer;
  supply_orders: { total: number; in_progress: number };
  refund_preview: CancellationRequestRefundPreview;
  requested_by?: { id: number; name: string } | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  cancellation_penalty?: number | null;
  created_at?: string;
}

export interface ApproveCancellationPayload {
  cancellation_penalty: number;
}

export interface ExtendPaymentPayload {
  due_date: string;
}

/** Customer reference on a debt row (flow 27 §9). `name = trade_name ?? legal_name`. */
export interface CustomerDebtCustomerRef {
  id: number;
  name: string;
  legal_name?: string | null;
  trade_name?: string | null;
}

/** Customer-scoped debt row (flow 27 §9). */
export interface CustomerDebtRow {
  customer: CustomerDebtCustomerRef;
  orders_count: number;
  total_debt: number;
  last_payment_date?: string | null;
  wallet_balance: number;
}

export interface CustomerDebtQueryParams extends DataTableQueryParams {
  search?: string;
}

/** One order inside the customer debt detail (flow 27 §9). */
export interface CustomerDebtOrder {
  /** Invoice id — the primary order identifier. */
  order_id: number;
  order_number: string;
  /** Secondary reference only. */
  pre_invoice_code?: string | null;
  status: string;
  status_label?: string;
  total: number;
  paid_amount: number;
  debt_amount: number;
  cancellation_penalty: number;
  created_at?: string;
  payments: InvoicePayment[];
}

export interface CustomerDebtSummary {
  orders_count: number;
  total_debt: number;
  last_payment_date?: string | null;
}

export interface CustomerDebtCustomer {
  id: number;
  name: string;
  legal_name?: string | null;
  trade_name?: string | null;
  national_id?: string | null;
  wallet?: { balance: number } | null;
  summary: CustomerDebtSummary;
  orders: CustomerDebtOrder[];
}

export interface CustomerDebtDetail {
  customer: CustomerDebtCustomer;
}
