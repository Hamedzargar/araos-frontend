// features/production-operations/services/production-operation.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  BulkScrapPayload,
  BulkScrapResult,
  CompleteBatchPayload,
  ProductionBatch,
  ProductionQcSummary,
  ProductionScrapRequest,
  ProductionUnit,
  QcScanResult,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";
import type {
  ProductionStop,
  ProductionStopReason,
  TotalStopPayload,
} from "../types";

const BATCHES = `${ADMIN_API_PREFIX}/production-batches`;
const UNITS = `${ADMIN_API_PREFIX}/production-units`;
const PRODUCTION = `${ADMIN_API_PREFIX}/production`;
const STOPS = `${ADMIN_API_PREFIX}/production-stops`;
const SCRAP_REQUESTS = `${ADMIN_API_PREFIX}/production-scrap-requests`;

export const productionOperationService = {
  /** POST /admin/production-batches/{id}/qc-scan — scan a package barcode (§14d). */
  async qcScan(batchId: number, barcode: string): Promise<QcScanResult> {
    const { data } = await adminApiClient.post<{ data: QcScanResult }>(
      `${BATCHES}/${batchId}/qc-scan`,
      { barcode }
    );
    return data.data;
  },

  /** TEMP: POST /admin/production-batches/{id}/qc-scan-all — mark all units QC-passed. */
  async qcScanAll(
    batchId: number
  ): Promise<{ batch: ProductionBatch; qc: ProductionQcSummary }> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch; qc: ProductionQcSummary };
    }>(`${BATCHES}/${batchId}/qc-scan-all`);
    return data.data;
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

  /** POST /admin/production-scrap-requests/{request}/resolve — warehouse resolves a scrap request (§3). */
  async resolveScrapRequest(
    requestId: number
  ): Promise<ProductionScrapRequest> {
    const { data } = await adminApiClient.post(
      `${SCRAP_REQUESTS}/${requestId}/resolve`
    );
    const payload = data as {
      data?: {
        request?: ProductionScrapRequest;
        scrap_request?: ProductionScrapRequest;
      };
      request?: ProductionScrapRequest;
      scrap_request?: ProductionScrapRequest;
    };
    return (
      payload.data?.request ??
      payload.data?.scrap_request ??
      payload.request ??
      payload.scrap_request ??
      (data as ProductionScrapRequest)
    );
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

  /** POST /admin/production-batches/{id}/start — start production (§14b.2). */
  async startBatch(batchId: number): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BATCHES}/${batchId}/start`);
    return data.data.batch;
  },

  /** GET /admin/production/stop-reasons — active total-stop reasons. */
  async getStopReasons(): Promise<ProductionStopReason[]> {
    const { data } = await adminApiClient.get<{
      stop_reasons?: ProductionStopReason[];
      data?: { stop_reasons?: ProductionStopReason[] } | ProductionStopReason[];
    }>(`${PRODUCTION}/stop-reasons`);
    if (Array.isArray(data.data)) return data.data;
    return data.stop_reasons ?? data.data?.stop_reasons ?? [];
  },

  /** POST /admin/production/stop — total production stop. */
  async stopProduction(payload: TotalStopPayload): Promise<ProductionStop> {
    const { data } = await adminApiClient.post<{
      data?: { stop?: ProductionStop };
      stop?: ProductionStop;
    }>(`${PRODUCTION}/stop`, payload);
    return (data.data?.stop ?? data.stop ?? data) as ProductionStop;
  },

  /** GET /admin/production/stops/active — the active total stop or null. */
  async getActiveStop(): Promise<ProductionStop | null> {
    const { data } = await adminApiClient.get<{
      data?: { stop?: ProductionStop | null };
      stop?: ProductionStop | null;
    }>(`${PRODUCTION}/stops/active`);
    return data.data?.stop ?? data.stop ?? null;
  },

  /** POST /admin/production-stops/{stop}/resume — resume production. */
  async resumeProduction(stopId: number): Promise<ProductionStop> {
    const { data } = await adminApiClient.post<{
      data?: { stop?: ProductionStop };
      stop?: ProductionStop;
    }>(`${STOPS}/${stopId}/resume`);
    return (data.data?.stop ?? data.stop ?? data) as ProductionStop;
  },
};
