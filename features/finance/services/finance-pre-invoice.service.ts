// features/finance/services/finance-pre-invoice.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  ApproveCancellationPayload,
  CancellationRequest,
  CancellationRequestDetail,
  CancellationRequestQueryParams,
  FinancePaymentRow,
  FinancePreInvoiceDetail,
  FinancePreInvoiceQueryParams,
  RejectInvoicePayload,
  RejectPaymentPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/finance/pre-invoices`;
const CANCELLATIONS = `${BASE}/cancellation-requests`;

/** Single-resource responses wrap the invoice as `{ data: { invoice } }`. */
function unwrapInvoice(payload: unknown): FinancePreInvoiceDetail {
  const data = (payload as { data?: { invoice?: FinancePreInvoiceDetail } } | null)
    ?.data;
  return (data?.invoice ?? payload) as FinancePreInvoiceDetail;
}

export const financePreInvoiceService = {
  /** GET /admin/finance/pre-invoices — payment-centric listing. */
  async getList(
    params?: FinancePreInvoiceQueryParams
  ): Promise<PaginatedResponse<FinancePaymentRow>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<FinancePaymentRow>
    >(BASE, { params });
    return data;
  },

  /** GET /admin/finance/pre-invoices/{invoice} — detail with finance extras. */
  async getById(id: number): Promise<FinancePreInvoiceDetail> {
    const { data } = await adminApiClient.get(`${BASE}/${id}`);
    return unwrapInvoice(data);
  },

  /** POST .../{invoice}/payments/{payment}/approve — no body. */
  async approvePayment(
    invoiceId: number,
    paymentId: number
  ): Promise<FinancePreInvoiceDetail> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/payments/${paymentId}/approve`
    );
    return unwrapInvoice(data);
  },

  /** POST .../{invoice}/payments/{payment}/reject — reason required. */
  async rejectPayment(
    invoiceId: number,
    paymentId: number,
    payload: RejectPaymentPayload
  ): Promise<FinancePreInvoiceDetail> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/payments/${paymentId}/reject`,
      payload
    );
    return unwrapInvoice(data);
  },

  /** POST .../{invoice}/approve — invoice-level approve (no pending payment). */
  async approveInvoice(invoiceId: number): Promise<FinancePreInvoiceDetail> {
    const { data } = await adminApiClient.post(`${BASE}/${invoiceId}/approve`);
    return unwrapInvoice(data);
  },

  /** POST .../{invoice}/reject — invoice-level reject (context = pre_invoice). */
  async rejectInvoice(
    invoiceId: number,
    payload: RejectInvoicePayload
  ): Promise<FinancePreInvoiceDetail> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/reject`,
      payload
    );
    return unwrapInvoice(data);
  },

  /** GET /admin/finance/pre-invoices/cancellation-requests */
  async getCancellationRequests(
    params?: CancellationRequestQueryParams
  ): Promise<PaginatedResponse<CancellationRequest>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<CancellationRequest>
    >(CANCELLATIONS, { params });
    return data;
  },

  /** GET .../cancellation-requests/{request} — finance drawer detail. */
  async getCancellationRequestDetail(
    requestId: number
  ): Promise<CancellationRequestDetail> {
    const { data } = await adminApiClient.get<{
      data: { cancellation_request: CancellationRequestDetail };
    }>(`${CANCELLATIONS}/${requestId}`);
    return data.data.cancellation_request;
  },

  /** POST .../cancellation-requests/{request}/approve — penalty required. */
  async approveCancellationRequest(
    requestId: number,
    payload: ApproveCancellationPayload
  ): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${CANCELLATIONS}/${requestId}/approve`,
      payload
    );
    return data;
  },

  /** POST .../cancellation-requests/{request}/reject — pre_invoice reason. */
  async rejectCancellationRequest(
    requestId: number,
    payload: RejectInvoicePayload
  ): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${CANCELLATIONS}/${requestId}/reject`,
      payload
    );
    return data;
  },
};
