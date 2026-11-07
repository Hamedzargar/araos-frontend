// features/production-operations/services/production-operation.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  BulkScrapPayload,
  BulkScrapResult,
  CompleteBatchPayload,
  ProductionBatch,
  ProductionUnit,
  QcScanResult,
  StopBatchPayload,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";

const BATCHES = `${ADMIN_API_PREFIX}/production-batches`;
const UNITS = `${ADMIN_API_PREFIX}/production-units`;

export const productionOperationService = {
  /** POST /admin/production-batches/{id}/qc-scan — scan a package barcode (§14d). */
  async qcScan(batchId: number, barcode: string): Promise<QcScanResult> {
    const { data } = await adminApiClient.post<{ data: QcScanResult }>(
      `${BATCHES}/${batchId}/qc-scan`,
      { barcode }
    );
    return data.data;
  },

  /** POST /admin/production-batches/{id}/stop — stop the batch. */
  async stop(
    batchId: number,
    payload: StopBatchPayload
  ): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BATCHES}/${batchId}/stop`, payload);
    return data.data.batch;
  },

  /** POST /admin/production-batches/{id}/scraps — bulk scrap → warehouse request (§14e). */
  async bulkScrap(
    batchId: number,
    payload: BulkScrapPayload
  ): Promise<BulkScrapResult> {
    const { data } = await adminApiClient.post<{ data: BulkScrapResult }>(
      `${BATCHES}/${batchId}/scraps`,
      payload
    );
    return data.data;
  },

  /** POST /admin/production-units/{id}/status — update a unit's status. */
  async updateUnitStatus(
    unitId: number,
    payload: UpdateUnitStatusPayload
  ): Promise<ProductionUnit> {
    const { data } = await adminApiClient.post<{
      data: { unit: ProductionUnit };
    }>(`${UNITS}/${unitId}/status`, payload);
    return data.data.unit;
  },

  /** POST /admin/production-batches/{id}/complete — manual batch completion (§14g). */
  async completeBatch(
    batchId: number,
    payload: CompleteBatchPayload
  ): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BATCHES}/${batchId}/complete`, payload);
    return data.data.batch;
  },
};
