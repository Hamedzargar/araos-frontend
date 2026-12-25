// features/pre-invoices/services/pre-invoice.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  AddPaymentPayload,
  BankAccount,
  CancelPreInvoicePayload,
  CreatePreInvoicePayload,
  PreInvoice,
  PreInvoiceCardQueryParams,
  PreInvoiceListResponse,
  PreviewRequest,
  PreviewResponse,
  ResolveLeadResponse,
  SaleMethodOption,
  TransitionPreInvoiceStatusPayload,
  UploadSlaPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/pre-invoices`;

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const preInvoiceService = {
  /** GET /admin/pre-invoices — control-center list (cards + stage counts). */
  async getList(
    params?: PreInvoiceCardQueryParams
  ): Promise<PreInvoiceListResponse> {
    const { data } = await adminApiClient.get<PreInvoiceListResponse>(BASE, {
      params,
    });
    return data;
  },

  /** GET /admin/pre-invoices/bank-accounts — company accounts for the payment select. */
  async getBankAccounts(): Promise<BankAccount[]> {
    const { data } = await adminApiClient.get<{
      data: { bank_accounts: BankAccount[] };
    }>(`${BASE}/bank-accounts`);
    return data.data.bank_accounts ?? [];
  },

  /** GET /admin/pre-invoices/sale-methods — configured sale methods for checkout. */
  async getSaleMethods(): Promise<SaleMethodOption[]> {
    const { data } = await adminApiClient.get<{
      data: { sale_methods: SaleMethodOption[] };
    }>(`${BASE}/sale-methods`);
    return data.data.sale_methods ?? [];
  },

  /** GET /admin/pre-invoices/lead — resolve the bridge lead by one-time code. */
  async resolveLead(preInvoiceCode: string): Promise<ResolveLeadResponse> {
    const { data } = await adminApiClient.get(
      `${BASE}/lead`,
      { params: { pre_invoice_code: preInvoiceCode } }
    );
    return unwrap<ResolveLeadResponse>(data);
  },

  /** POST /admin/pre-invoices/preview — live per-line price + MOQ + lead time + totals. */
  async preview(request: PreviewRequest): Promise<PreviewResponse> {
    const { data } = await adminApiClient.post(
      `${BASE}/preview`,
      request
    );
    return unwrap<PreviewResponse>(data);
  },

  /** POST /admin/pre-invoices — create the pre-invoice. */
  async create(payload: CreatePreInvoicePayload): Promise<PreInvoice> {
    const { data } = await adminApiClient.post(
      BASE,
      payload
    );
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },

  /** GET /admin/pre-invoices/{invoice} — show a stored pre-invoice. */
  async getById(id: number): Promise<PreInvoice> {
    const { data } = await adminApiClient.get(`${BASE}/${id}`);
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },

  /** POST /admin/pre-invoices/{invoice}/payments — add a payment to an order. */
  async addPayment(
    invoiceId: number,
    payload: AddPaymentPayload
  ): Promise<PreInvoice> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/payments`,
      payload
    );
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },

  /** POST /admin/pre-invoices/{invoice}/sla — attach the signed SLA (sets customer_approved). */
  async uploadSla(
    invoiceId: number,
    payload: UploadSlaPayload
  ): Promise<PreInvoice> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/sla`,
      payload
    );
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },

  /** GET /admin/pre-invoices/{invoice}/commitment-form — printable PDF (blob). */
  async getCommitmentForm(invoiceId: number): Promise<Blob> {
    const { data } = await adminApiClient.get(
      `${BASE}/${invoiceId}/commitment-form`,
      { responseType: "blob" }
    );
    return data;
  },

  /** GET /admin/pre-invoices/{invoice}/pdf — downloadable pre-invoice/invoice PDF (blob). */
  async getPdf(invoiceId: number): Promise<Blob> {
    const { data } = await adminApiClient.get(
      `${BASE}/${invoiceId}/pdf`,
      { responseType: "blob" }
    );
    return data;
  },

  /** POST /admin/pre-invoices/{invoice}/cancel — cancel + refund paid to the wallet. */
  async cancel(
    invoiceId: number,
    payload: CancelPreInvoicePayload
  ): Promise<PreInvoice> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/cancel`,
      payload
    );
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },

  /** POST /admin/pre-invoices/{invoice}/status — advance the stored status. */
  async transitionStatus(
    invoiceId: number,
    payload: TransitionPreInvoiceStatusPayload
  ): Promise<PreInvoice> {
    const { data } = await adminApiClient.post(
      `${BASE}/${invoiceId}/status`,
      payload
    );
    return unwrap<{ invoice: PreInvoice }>(data).invoice;
  },
};
