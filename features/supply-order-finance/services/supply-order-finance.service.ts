// features/supply-order-finance/services/supply-order-finance.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type { SupplyOrder } from "@/features/supply-orders/types";
import type {
  CreatePaymentOrdersPayload,
  LateReceiptPayload,
  PayPaymentOrderPayload,
  RejectPaymentRequestPayload,
  SupplyPaymentMismatchType,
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

  /** GET .../mismatch-types — configured mismatch types (`WE` | `WS` | `BS`). */
  async getMismatchTypes(): Promise<SupplyPaymentMismatchType[]> {
    const { data } = await adminApiClient.get(
      `${REQUESTS}/mismatch-types`
    );
    const payload = data as {
      mismatch_types?: SupplyPaymentMismatchType[];
      data?: { mismatch_types?: SupplyPaymentMismatchType[] };
    };
    return payload.mismatch_types ?? payload.data?.mismatch_types ?? [];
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

  /** POST .../{request}/reject — finance rejects the uploaded receipt/amounts. */
  async rejectPaymentRequest(
    requestId: number,
    payload: RejectPaymentRequestPayload
  ): Promise<{
    payment_request: SupplyPaymentRequest;
    supply_order?: SupplyOrder;
  }> {
    const { data } = await adminApiClient.post(
      `${REQUESTS}/${requestId}/reject`,
      payload
    );
    const body = data as {
      data?: {
        payment_request?: SupplyPaymentRequest;
        supply_order?: SupplyOrder;
      };
    };
    return {
      payment_request:
        body.data?.payment_request ?? (data as SupplyPaymentRequest),
      supply_order: body.data?.supply_order,
    };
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
