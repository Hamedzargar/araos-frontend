// features/supply-orders/services/supply-order.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  ComponentApprovalPayload,
  CreateSupplyOrderPayload,
  DeliverSupplyOrderPayload,
  SettlementPayload,
  StageRejectPayload,
  StageUpdatePayload,
  SupplyOrder,
  SupplyOrderListResponse,
  SupplyOrderQueryParams,
  SupplyPaymentPayload,
  SupplyRequestPayload,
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

  /** POST /admin/supply-orders/{id}/deliver — full (no body) or partial. */
  async deliver(
    id: number,
    payload?: DeliverSupplyOrderPayload
  ): Promise<void> {
    if (payload) {
      await adminApiClient.post(`${BASE}/${id}/deliver`, payload);
    } else {
      await adminApiClient.post(`${BASE}/${id}/deliver`);
    }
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

  /** POST .../{id}/requests — supplier submits the invoice + amount (§16.9). */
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

  /** POST .../{id}/requests/{request}/approve — finance approves (§16.9). */
  async approveRequest(id: number, requestId: number): Promise<SupplyOrder> {
    const { data } = await adminApiClient.post(
      `${BASE}/${id}/requests/${requestId}/approve`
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
};
