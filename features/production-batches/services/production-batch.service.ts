// features/production-batches/services/production-batch.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  ApproveBatchItemsPayload,
  AssignLinePayload,
  ProductionBatch,
  ProductionBatchQueryParams,
  ProductionBatchStats,
  SplitBatchPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/production-batches`;

export const productionBatchService = {
  /** GET /admin/production-batches — paginated list. */
  async getList(
    params?: ProductionBatchQueryParams
  ): Promise<PaginatedResponse<ProductionBatch>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<ProductionBatch>
    >(BASE, { params });
    return data;
  },

  // sady: آمار وضعیت‌ها از GET /admin/production-batches/stats
  async getStats(): Promise<ProductionBatchStats> {
    const { data } = await adminApiClient.get<ProductionBatchStats>(
      `${BASE}/stats`
    );
    const record = data as unknown as Record<string, unknown>;
    return (record?.data ?? record) as ProductionBatchStats;
  },

  /** GET /admin/production-batches/{id} — show (loads items, units, scraps). */
  async getById(id: number): Promise<ProductionBatch> {
    const { data } = await adminApiClient.get<{
      data: { batch: ProductionBatch };
    }>(`${BASE}/${id}`);
    return data.data.batch;
  },

  /** POST /admin/production-batches/{id}/approve-items — approve the BOM items (§14b.1). */
  async approveItems(
    id: number,
    payload: ApproveBatchItemsPayload
  ): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BASE}/${id}/approve-items`, payload);
    return data.data.batch;
  },

  /** GET /admin/production-batches/{id}/barcodes — A4 package barcode PDF (§14b). */
  async getBarcodes(id: number): Promise<Blob> {
    const { data } = await adminApiClient.get(`${BASE}/${id}/barcodes`, {
      responseType: "blob",
    });
    return data;
  },

  /** POST /admin/production-batches/{id}/line — assign the production line (§14b). */
  async assignLine(
    id: number,
    payload: AssignLinePayload
  ): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BASE}/${id}/line`, payload);
    return data.data.batch;
  },

  /** POST /admin/production-batches/{id}/start — start production (§14b.2). */
  async start(id: number): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BASE}/${id}/start`);
    return data.data.batch;
  },

  /** POST /admin/production-batches/{id}/split — split a partially done batch (§2.7). */
  async split(
    id: number,
    payload: SplitBatchPayload
  ): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BASE}/${id}/split`, payload);
    return data.data.batch;
  },
};
