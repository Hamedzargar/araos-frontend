// features/deliveries/services/delivery.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DeliverOrderPayload,
  DeliverOrderResponse,
  DeliveryListResponse,
  DeliveryOrder,
  DeliveryQueryParams,
  OrderQualification,
  QualificationStats,
  SaveQualificationPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/deliveries`;

export const deliveryService = {
  /** GET /admin/deliveries — invoices ready for delivery / delivered. */
  async getList(params?: DeliveryQueryParams): Promise<DeliveryListResponse> {
    const { data } = await adminApiClient.get<DeliveryListResponse>(BASE, {
      params,
    });
    return data;
  },

  /** GET /admin/deliveries/qualification-stats — evaluation status counts. */
  async getQualificationStats(): Promise<QualificationStats> {
    const { data } = await adminApiClient.get<{ data: QualificationStats }>(
      `${BASE}/qualification-stats`
    );
    return data.data;
  },

  /** GET /admin/deliveries/{invoice} — delivery order detail. */
  async getById(invoiceId: number): Promise<DeliveryOrder> {
    const { data } = await adminApiClient.get<{
      data: { delivery_order: DeliveryOrder };
    }>(`${BASE}/${invoiceId}`);
    return data.data.delivery_order;
  },

  /** POST /admin/deliveries/{invoice} — deliver the order to the customer. */
  async deliver(
    invoiceId: number,
    payload: DeliverOrderPayload
  ): Promise<DeliverOrderResponse> {
    const { data } = await adminApiClient.post<{
      data: DeliverOrderResponse;
    }>(`${BASE}/${invoiceId}`, payload);
    return data.data;
  },

  /** GET /admin/deliveries/{invoice}/qualification — order qualification. */
  async getQualification(invoiceId: number): Promise<OrderQualification> {
    const { data } = await adminApiClient.get<{
      data: { qualification: OrderQualification };
    }>(`${BASE}/${invoiceId}/qualification`);
    return data.data.qualification;
  },

  /** GET /admin/deliveries/{invoice}/lead-history — تاریخچه کامل لید سفارش */
  async getLeadHistory(invoiceId: number): Promise<{
    lead: import("@/features/leads/types").Lead;
    notes: import("@/features/leads/types").LeadFeedNote[];
  }> {
    const { data } = await adminApiClient.get<{
      data: {
        lead: import("@/features/leads/types").Lead;
        notes: import("@/features/leads/types").LeadFeedNote[];
      };
    }>(`${BASE}/${invoiceId}/lead-history`);
    return data.data;
  },

  /** POST /admin/deliveries/{invoice}/qualification — save answers. */
  async saveQualification(
    invoiceId: number,
    payload: SaveQualificationPayload
  ): Promise<OrderQualification> {
    const { data } = await adminApiClient.post<{
      data: { qualification: OrderQualification };
    }>(`${BASE}/${invoiceId}/qualification`, payload);
    return data.data.qualification;
  },
};
