// features/credits/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";
import type { InvoicePayment } from "@/features/pre-invoices/types";

export type CreditStatus =
  | "requested"
  | "customer_confirmed"
  | "signed_document_uploaded"
  | "approved"
  | "rejected"
  | "consumed"
  | "paid"
  | "cancelled";

export const CREDIT_STATUS_LABELS: Record<CreditStatus, string> = {
  requested: "در انتظار تایید مشتری",
  customer_confirmed: "تایید مشتری",
  signed_document_uploaded: "در انتظار تایید مالی",
  approved: "تایید شده",
  rejected: "رد شده",
  consumed: "مصرف شده",
  paid: "پرداخت شده",
  cancelled: "لغو شده",
};

export interface CreditInvoice {
  id: number;
  pre_invoice_code?: string | null;
  number?: string | number | null;
  is_invoice?: boolean;
  type?: "pre_invoice" | "invoice";
  type_label?: string;
  total?: number;
  status?: string | null;
  status_label?: string | null;
  delivery_date?: string | null;
  items?: {
    id: number;
    bundle?: {
      id: number;
      name: string;
      description?: string | null;
      featured_image?: string | null;
    } | null;
    quantity: number;
    unit_price: number;
    line_total: number;
    delivery_date?: string | null;
  }[];
}

export interface CreditCustomer {
  id: number;
  legal_name: string;
  national_id?: string | null;
  economic_code?: string | null;
  trade_name?: string | null;
  addresses?: {
    id: number;
    address_name: string;
    address_detail: string;
    phone_number?: string | null;
  }[];
  relations?: {
    id: number;
    full_name: string;
    phone?: string | null;
    organizational_unit?: string | null;
    organizational_position?: string | null;
  }[];
}

export interface Credit {
  id: number;
  status: CreditStatus;
  status_label: string;
  requested_amount: number;
  approved_amount?: number | null;
  due_date: string;
  credit_code?: string | null;
  sale_note?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  signed_media_id?: number | null;
  signed_document_url?: string | null;
  /** Signed document object as returned by the API. */
  signed_document?: {
    id: number;
    url: string;
    file_name: string;
  } | null;
  requested_by?: { id: number; name: string } | null;
  approved_by?: { id: number; name: string } | null;
  rejected_by?: { id: number; name: string } | null;
  rejection?: {
    reason_id: number | null;
    reason_title: string | null;
    notes: string | null;
  } | null;
  customer_confirmed_at?: string | null;
  document_uploaded_at?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  consumed_at?: string | null;
  paid_at?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  invoice?: CreditInvoice | null;
  customer?: CreditCustomer | null;
}

export interface CreditMetrics {
  awaiting_finance: number;
  awaiting_finance_amount: number;
  approved: number;
  approved_amount: number;
  rejected: number;
  rejected_amount: number;
  total: number;
  total_requested_amount: number;
  total_approved_amount: number;
}

export interface CreditQueryParams extends DataTableQueryParams {
  status?: CreditStatus;
  invoice_id?: number;
  customer_id?: number;
  due_from?: string;
  due_to?: string;
}

export interface CreateCreditPayload {
  requested_amount: number;
  due_date: string;
  sale_note?: string;
}

export interface CustomerConfirmPayload {
  customer_name: string;
  customer_phone: string;
}

export interface UploadSignedDocumentPayload {
  signed_media_id: number;
}

export interface ApproveCreditPayload {
  approved_amount: number;
}

export interface RejectCreditPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

export interface CreditRejectionReason {
  id: number;
  title: string;
}

export type PaymentSource = "invoice_remaining" | "credit";
export type FinancePaymentStatus =
  | "pending"
  | "paid"
  | "overdue"
  | "bounced"
  | "cancelled";

export const PAYMENT_SOURCE_LABELS: Record<PaymentSource, string> = {
  invoice_remaining: "مانده سفارش",
  credit: "اعتباری",
};

export interface FinanceDuePayment {
  id: number;
  source: PaymentSource;
  source_label?: string;
  method?: string | null;
  method_label?: string | null;
  status: FinancePaymentStatus;
  status_label: string;
  amount: number;
  paid_amount?: number;
  remaining_amount?: number;
  due_date: string;
  paid_at?: string | null;
  payment_date?: string | null;
  last_payment_date?: string | null;
  credit_code?: string | null;
  credit_id?: number | null;
  decision_required?: boolean;
  decision_type?: string | null;
  decision_date?: string | null;
  check_due_date?: string | null;
  check_number?: string | null;
  notes?: string | null;
  invoice?: {
    id: number;
    pre_invoice_code?: string | null;
    number?: string | null;
    total?: number;
    delivery_date?: string | null;
  } | null;
  customer?: { id: number; legal_name: string } | null;
  payments?: InvoicePayment[];
  created_at?: string;
}

export interface FinancePaymentMetrics {
  pending: number;
  pending_amount: number;
  paid: number;
  paid_amount: number;
  overdue: number;
  overdue_amount: number;
  bounced: number;
  bounced_amount: number;
  decision_required: number;
  decision_required_amount: number;
  total: number;
  total_amount: number;
  invoice_remaining_count: number;
  invoice_remaining_amount: number;
  credit_count: number;
  credit_amount: number;
}

export interface FinancePaymentQueryParams extends DataTableQueryParams {
  source?: PaymentSource;
  status?: FinancePaymentStatus;
  due_from?: string;
  due_to?: string;
  customer_id?: number;
  invoice_id?: number;
}

export interface PayPaymentPayload {
  method?: string;
  payment_date?: string | null;
  notes?: string | null;
}
