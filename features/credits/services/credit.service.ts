// features/credits/services/credit.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  ApproveCreditPayload,
  CreateCreditPayload,
  Credit,
  CreditQueryParams,
  CreditRejectionReason,
  CustomerConfirmPayload,
  FinanceDuePayment,
  FinancePaymentQueryParams,
  PayPaymentPayload,
  RejectCreditPayload,
  UploadSignedDocumentPayload,
} from "../types";

const PRE_INVOICES = `${ADMIN_API_PREFIX}/pre-invoices`;
const CREDITS = `${ADMIN_API_PREFIX}/credits`;
const FINANCE_CREDITS = `${ADMIN_API_PREFIX}/finance/credits`;
const FINANCE_PAYMENTS = `${ADMIN_API_PREFIX}/finance/payments`;

function unwrapCredit(payload: unknown): Credit {
  const data = (payload as { data?: { credit?: Credit } } | null)?.data;
  return (data?.credit ?? payload) as Credit;
}

function unwrapList<T>(payload: unknown, key: string): T[] {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record[key])) return record[key] as T[];
    if (Array.isArray(record.data)) return record.data as T[];
    const data = record.data as Record<string, unknown> | undefined;
    if (data && Array.isArray(data[key])) return data[key] as T[];
  }
  return [];
}

export const creditService = {
  /** POST /admin/pre-invoices/{invoice}/credits — sale requests a credit. */
  async requestCredit(
    invoiceId: number,
    payload: CreateCreditPayload
  ): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${PRE_INVOICES}/${invoiceId}/credits`,
      payload
    );
    return unwrapCredit(data);
  },

  /** POST /admin/credits/{credit}/customer — customer name + phone. */
  async confirmCustomer(
    creditId: number,
    payload: CustomerConfirmPayload
  ): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${CREDITS}/${creditId}/customer`,
      payload
    );
    return unwrapCredit(data);
  },

  /** POST /admin/credits/{credit}/document — attach the scanned signed form. */
  async uploadSignedDocument(
    creditId: number,
    payload: UploadSignedDocumentPayload
  ): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${CREDITS}/${creditId}/document`,
      payload
    );
    return unwrapCredit(data);
  },

  /** GET /admin/credits/{credit} — sale credit detail. */
  async getCredit(creditId: number): Promise<Credit> {
    const { data } = await adminApiClient.get(`${CREDITS}/${creditId}`);
    return unwrapCredit(data);
  },

  /** POST /admin/credits/{credit}/consume — create the invoice payment. */
  async consume(creditId: number): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${CREDITS}/${creditId}/consume`
    );
    return unwrapCredit(data);
  },

  /** POST /admin/credits/{credit}/cancel — cancel before approval. */
  async cancel(creditId: number): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${CREDITS}/${creditId}/cancel`
    );
    return unwrapCredit(data);
  },

  /** GET /admin/finance/credits — finance approval list + metrics. */
  async getFinanceCredits(
    params?: CreditQueryParams
  ): Promise<PaginatedResponse<Credit>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Credit>>(
      FINANCE_CREDITS,
      { params }
    );
    return data;
  },

  /** GET /admin/finance/credits/{credit} — finance credit detail. */
  async getFinanceCredit(creditId: number): Promise<Credit> {
    const { data } = await adminApiClient.get(
      `${FINANCE_CREDITS}/${creditId}`
    );
    return unwrapCredit(data);
  },

  /** POST /admin/finance/credits/{credit}/approve — finance decides the amount. */
  async approveCredit(
    creditId: number,
    payload: ApproveCreditPayload
  ): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${FINANCE_CREDITS}/${creditId}/approve`,
      payload
    );
    return unwrapCredit(data);
  },

  /** POST /admin/finance/credits/{credit}/reject — reason required. */
  async rejectCredit(
    creditId: number,
    payload: RejectCreditPayload
  ): Promise<Credit> {
    const { data } = await adminApiClient.post(
      `${FINANCE_CREDITS}/${creditId}/reject`,
      payload
    );
    return unwrapCredit(data);
  },

  /** GET /admin/finance/credits/rejection-reasons — context = credit. */
  async getRejectionReasons(): Promise<CreditRejectionReason[]> {
    const { data } = await adminApiClient.get(
      `${FINANCE_CREDITS}/rejection-reasons`
    );
    return unwrapList<CreditRejectionReason>(data, "rejection_reasons");
  },

  /** GET /admin/finance/payments — due payments (invoice_remaining + credit). */
  async getDuePayments(
    params?: FinancePaymentQueryParams
  ): Promise<PaginatedResponse<FinanceDuePayment>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<FinanceDuePayment>
    >(FINANCE_PAYMENTS, { params });
    return data;
  },

  /** POST /admin/finance/payments/{payment}/pay — mark a due payment paid. */
  async payPayment(
    paymentId: number,
    payload: PayPaymentPayload
  ): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${FINANCE_PAYMENTS}/${paymentId}/pay`,
      payload
    );
    return data;
  },
};
