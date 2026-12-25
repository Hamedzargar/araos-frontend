// features/operation-decisions/services/operation-decision.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type {
  OperationDecision,
  OperationDecisionQueryParams,
  OperationDecisionStats,
  OperationShiftsQueryParams,
  OperationShiftsResponse,
  StoreOperationDecisionPayload,
  SystematicSupplier,
} from "../types";

function unwrapDecision(payload: unknown): OperationDecision {
  const data = (
    payload as { data?: { operation_decision?: OperationDecision } } | null
  )?.data;
  return (data?.operation_decision ?? payload) as OperationDecision;
}

export const operationDecisionService = {
  // sady: آمار وضعیت تصمیم‌ها از GET /admin/operation-decisions/stats
  async getStats(): Promise<OperationDecisionStats> {
    const { data } = await adminApiClient.get<OperationDecisionStats>(
      `${ADMIN_API_PREFIX}/operation-decisions/stats`
    );
    const record = data as unknown as Record<string, unknown>;
    return (record?.data ?? record) as OperationDecisionStats;
  },

  /** GET /admin/operation-decisions — paginated decision list. */
  async getList(
    params?: OperationDecisionQueryParams
  ): Promise<PaginatedResponse<OperationDecision>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<OperationDecision>
    >(`${ADMIN_API_PREFIX}/operation-decisions`, { params });
    return data;
  },

  /** POST /admin/supply-orders/{order}/operation-decision — control-1. */
  async createForSupplyOrder(
    supplyOrderId: number,
    payload: StoreOperationDecisionPayload
  ): Promise<OperationDecision> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/supply-orders/${supplyOrderId}/operation-decision`,
      payload
    );
    return unwrapDecision(data);
  },

  /** POST /admin/production-batches/{batch}/operation-decision — control-2/3. */
  async createForBatch(
    batchId: number,
    payload: StoreOperationDecisionPayload
  ): Promise<OperationDecision> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/production-batches/${batchId}/operation-decision`,
      payload
    );
    return unwrapDecision(data);
  },

  /** GET /admin/products/{product}/systematic-suppliers — supplier picker. */
  async getSystematicSuppliers(
    productId: number,
    excludeSupplierId?: number | null
  ): Promise<SystematicSupplier[]> {
    const { data } = await adminApiClient.get<{ data: SystematicSupplier[] }>(
      `${ADMIN_API_PREFIX}/products/${productId}/systematic-suppliers`,
      {
        params: excludeSupplierId
          ? { exclude_supplier_id: excludeSupplierId }
          : undefined,
      }
    );
    return data.data ?? [];
  },

  /** GET /admin/supply-orders/{order}/operation-shifts */
  async getSupplyOrderOperationShifts(
    orderId: number,
    params: OperationShiftsQueryParams
  ): Promise<OperationShiftsResponse> {
    const { data } = await adminApiClient.get<{ data: OperationShiftsResponse }>(
      `${ADMIN_API_PREFIX}/supply-orders/${orderId}/operation-shifts`,
      { params }
    );
    return data.data;
  },

  /** GET /admin/production-batches/{batch}/operation-shifts */
  async getBatchOperationShifts(
    batchId: number,
    params: OperationShiftsQueryParams
  ): Promise<OperationShiftsResponse> {
    const { data } = await adminApiClient.get<{ data: OperationShiftsResponse }>(
      `${ADMIN_API_PREFIX}/production-batches/${batchId}/operation-shifts`,
      { params }
    );
    return data.data;
  },
};
