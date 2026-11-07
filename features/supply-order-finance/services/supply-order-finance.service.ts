// features/supply-order-finance/services/supply-order-finance.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  CreatePaymentOrdersPayload,
  LateReceiptPayload,
  PayPaymentOrderPayload,
  SupplyPaymentOrder,
  SupplyPaymentOrderQueryParams,
  SupplyPaymentRequest,
  SupplyPaymentRequestQueryParams,
} from "../types";

const REQUESTS = `${ADMIN_API_PREFIX}/finance/supply-order-payment-requests`;
const ORDERS = `${ADMIN_API_PREFIX}/finance/supply-order-payment-orders`;
const SUPPLY_ORDERS = `${ADMIN_API_PREFIX}/supply-orders`;

function unwrapRequest(payload: unknown): SupplyPaymentRequest {
  const data = (
    payload as {
      data?: {
        payment_request?: SupplyPaymentRequest;
        request?: SupplyPaymentRequest;
      };
    } | null
  )?.data;
  return (data?.payment_request ?? data?.request ?? payload) as SupplyPaymentRequest;
}

function unwrapOrder(payload: unknown): SupplyPaymentOrder {
  const data = (
    payload as { data?: { payment_order?: SupplyPaymentOrder } } | null
  )?.data;
  return (data?.payment_order ?? payload) as SupplyPaymentOrder;
}

export const supplyOrderFinanceService = {
  /** GET /admin/finance/supply-order-payment-requests */
  async getRequests(
    params?: SupplyPaymentRequestQueryParams
  ): Promise<PaginatedResponse<SupplyPaymentRequest>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<SupplyPaymentRequest>
    >(REQUESTS, { params });
    return data;
  },

  /** GET /admin/finance/supply-order-payment-requests/{request} */
  async getRequest(id: number): Promise<SupplyPaymentRequest> {
    const { data } = await adminApiClient.get(`${REQUESTS}/${id}`);
    return unwrapRequest(data);
  },

  /** POST .../{request}/approve */
  async approveRequest(id: number): Promise<SupplyPaymentRequest> {
    const { data } = await adminApiClient.post(`${REQUESTS}/${id}/approve`);
    return unwrapRequest(data);
  },

  /** POST .../{request}/reject */
  async rejectRequest(
    id: number,
    payload: { rejection_reason_id: number; rejection_notes?: string }
  ): Promise<SupplyPaymentRequest> {
    const { data } = await adminApiClient.post(
      `${REQUESTS}/${id}/reject`,
      payload
    );
    return unwrapRequest(data);
  },

  /** POST .../{request}/payment-orders */
  async createPaymentOrders(
    requestId: number,
    payload: CreatePaymentOrdersPayload
  ): Promise<SupplyPaymentRequest> {
    const { data } = await adminApiClient.post(
      `${REQUESTS}/${requestId}/payment-orders`,
      payload
    );
    return unwrapRequest(data);
  },

  /** GET /admin/finance/supply-order-payment-orders — treasury queue. */
  async getPaymentOrders(
    params?: SupplyPaymentOrderQueryParams
  ): Promise<PaginatedResponse<SupplyPaymentOrder>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<SupplyPaymentOrder>
    >(ORDERS, { params });
    return data;
  },

  /** GET /admin/finance/supply-order-payment-orders/{paymentOrder} */
  async getPaymentOrder(id: number): Promise<SupplyPaymentOrder> {
    const { data } = await adminApiClient.get(`${ORDERS}/${id}`);
    return unwrapOrder(data);
  },

  /** GET /admin/finance/supply-order-payment-requests/rejection-reasons */
  async getRejectionReasons(): Promise<
    { id: number; title: string }[]
  > {
    const { data } = await adminApiClient.get(
      `${REQUESTS}/rejection-reasons`
    );
    const payload = data as {
      rejection_reasons?: { id: number; title: string }[];
      data?: { rejection_reasons?: { id: number; title: string }[] };
    };
    return (
      payload.rejection_reasons ??
      payload.data?.rejection_reasons ??
      []
    );
  },

  /** POST /admin/finance/supply-order-payment-orders/{paymentOrder}/pay */
  async payPaymentOrder(
    paymentOrderId: number,
    payload: PayPaymentOrderPayload
  ): Promise<SupplyPaymentOrder> {
    const { data } = await adminApiClient.post(
      `${ORDERS}/${paymentOrderId}/pay`,
      payload
    );
    return unwrapOrder(data);
  },

  /** PUT /admin/supply-orders/{order}/payment-requests/{request}/receipt */
  async updateLateReceipt(
    orderId: number,
    requestId: number,
    payload: LateReceiptPayload
  ): Promise<unknown> {
    const { data } = await adminApiClient.put(
      `${SUPPLY_ORDERS}/${orderId}/payment-requests/${requestId}/receipt`,
      payload
    );
    return data;
  },
};
