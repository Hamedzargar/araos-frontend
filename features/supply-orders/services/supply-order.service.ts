// features/supply-orders/services/supply-order.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  ComponentApprovalPayload,
  CreateSupplyOrderPayload,
  DecideIssuePayload,
  DelayPayload,
  DelayedReceiptPayload,
  DeliveryDatePayload,
  PaymentOrderRejectPayload,
  PaymentRequestPayload,
  PaymentRequestReceiptPayload,
  PaymentRequirementPayload,
  SettlementPayload,
  StageRejectPayload,
  StageUpdatePayload,
  SupplyOrder,
  SupplyOrderListResponse,
  SupplyOrderQueryParams,
  SupplyPaymentPayload,
  SupplyRequestPayload,
  WarehouseApprovePayload,
  WarehouseIncomingListResponse,
  WarehouseIncomingQueryParams,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/supply-orders`;

/** Single-resource responses wrap the entity as `{ data: { supply_order } }`. */
function unwrapOrder(payload: unknown): SupplyOrder {
  const data = (payload as { data?: { supply_order?: SupplyOrder } } | null)
    ?.data;
  return (data?.supply_order ?? payload) as SupplyOrder;
}

export const supplyOrderService = {
  /** GET /admin/supply-orders — paginated list (with `meta.metrics`). */
  async getList(
    params?: SupplyOrderQueryParams
  ): Promise<SupplyOrderListResponse> {
    const { data } = await adminApiClient.get<SupplyOrderListResponse>(BASE, {
      params,
    });
    return data;
  },

  /** GET /admin/warehouse/supply-orders — warehouse incoming queue (§5.2). */
  async getWarehouseIncoming(
    params?: WarehouseIncomingQueryParams
  ): Promise<WarehouseIncomingListResponse> {
    const { data } = await adminApiClient.get<WarehouseIncomingListResponse>(
      `${ADMIN_API_PREFIX}/warehouse/supply-orders`,
      { params }
    );
    return data;
  },

  /** GET /admin/supply-orders/{id} — show (includes items). */
  async getById(id: number): Promise<SupplyOrder> {
    const { data } = await adminApiClient.get(`${BASE}/${id}`);
    return unwrapOrder(data);
  },

  /** POST /admin/supply-orders — create one order for one supplier. */
  async create(payload: CreateSupplyOrderPayload): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(BASE, payload);
    return unwrapOrder(data);
  },

  /** POST /admin/supply-orders/{id}/delivery-date — supplier announces the promised date (§16.10). */
  async setDeliveryDate(
    id: number,
    payload: DeliveryDatePayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/delivery-date`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST /admin/supply-orders/{id}/delay — announce a delay (§16.10). */
  async delay(id: number, payload: DelayPayload): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(`${BASE}/${id}/delay`, payload);
    return unwrapOrder(data);
  },

  /** POST .../components/{component}/design-approve — supplier step 1 (design files). */
  async approveComponentDesign(
    id: number,
    componentId: number,
    payload: ComponentApprovalPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/components/${componentId}/design-approve`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../components/{component}/approve — supplier step 2 (the supply line). */
  async approveComponent(
    id: number,
    componentId: number,
    payload: ComponentApprovalPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/components/${componentId}/approve`,
      payload
    );
    return unwrapOrder(data);
  },

  /** PUT /admin/supply-orders/{id} — settlement & credit. */
  async update(id: number, payload: SettlementPayload): Promise<SupplyOrder> {
    const { data } = await adminApiClient.put(`${BASE}/${id}`, payload);
    return unwrapOrder(data);
  },

  /** POST /admin/supply-orders/{id}/stages/{stage} — advance a workflow stage. */
  async updateStage(
    id: number,
    stage: string,
    payload: StageUpdatePayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/stages/${stage}`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/accept — supplier accepts the order (§16.9). */
  async accept(id: number): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(`${BASE}/${id}/accept`);
    return unwrapOrder(data);
  },

  /** POST .../{id}/requests — supplier submits the invoice + amount (§16.9 legacy). */
  async createRequest(
    id: number,
    payload: SupplyRequestPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/requests`,
      payload
    );
    return unwrapOrder(data);
  },

  /** PATCH .../{id}/payment-requirement — set the finance gate. */
  async setPaymentRequirement(
    id: number,
    payload: PaymentRequirementPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.patch(
      `${BASE}/${id}/payment-requirement`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/payment-requests — create the gated payment request. */
  async createPaymentRequest(
    id: number,
    payload: PaymentRequestPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/payment-requests`,
      payload
    );
    return unwrapOrder(data);
  },

  /** PUT .../{id}/payment-requests/{request}/receipt — late receipt (no-gate). */
  async updatePaymentRequestReceipt(
    id: number,
    requestId: number,
    payload: PaymentRequestReceiptPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.put(
      `${BASE}/${id}/payment-requests/${requestId}/receipt`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/requests/{request}/reject — finance rejects (§16.9). */
  async rejectRequest(
    id: number,
    requestId: number,
    payload: StageRejectPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/requests/${requestId}/reject`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/payments — finance records a payment (§16.9). */
  async addPayment(
    id: number,
    payload: SupplyPaymentPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/payments`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/stages/{stage}/reject — supplier rejects at a stage (§16.9). */
  async rejectStage(
    id: number,
    stage: string,
    payload: StageRejectPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/stages/${stage}/reject`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/warehouse-approve — warehouse receipts the goods (§16.11). */
  async warehouseApprove(
    id: number,
    payload: WarehouseApprovePayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/warehouse-approve`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/decide-issue — split or resource after the buffer (§16.11). */
  async decideIssue(
    id: number,
    payload: DecideIssuePayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/decide-issue`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/payment-orders/{paymentOrder}/approve — supplier approves a paid order. */
  async approvePaymentOrder(
    id: number,
    paymentOrderId: number
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/payment-orders/${paymentOrderId}/approve`
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/payment-orders/{paymentOrder}/reject — supplier rejects a paid order. */
  async rejectPaymentOrder(
    id: number,
    paymentOrderId: number,
    payload: PaymentOrderRejectPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/payment-orders/${paymentOrderId}/reject`,
      payload
    );
    return unwrapOrder(data);
  },

  /** POST .../{id}/cancel — admin cancels a flagged supply order (flow 27). */
  async cancel(id: number): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(`${BASE}/${id}/cancel`);
    return unwrapOrder(data);
  },

  /** POST .../{id}/delayed-receipt — cash-mode delayed order receipt. */
  async createDelayedReceipt(
    id: number,
    payload: DelayedReceiptPayload
  ): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/delayed-receipt`,
      payload
    );
    return unwrapOrder(data);
  },
};
