// features/production-reports/services/production-report.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  BarcodeReportQueryParams,
  BarcodeReportResponse,
  FinalizedBatch,
  FinalizedBatchQueryParams,
  ProductionBatch,
} from "@/features/production-batches/types";
import {
  barcodeReportQuerySchema,
  finalizedBatchQuerySchema,
} from "../schemas/production-report.schema";

const FINALIZED = `${ADMIN_API_PREFIX}/production/finalized-batches`;
const BARCODE_REPORT = `${ADMIN_API_PREFIX}/production/barcode-report`;
const BATCHES = `${ADMIN_API_PREFIX}/production-batches`;

export const productionReportService = {
  /** GET /admin/production/finalized-batches (§14h). */
  async getFinalizedBatches(
    params?: FinalizedBatchQueryParams
  ): Promise<PaginatedResponse<FinalizedBatch>> {
    const query = finalizedBatchQuerySchema.parse(params ?? {});
    const { data } = await adminApiClient.get<PaginatedResponse<FinalizedBatch>>(
      FINALIZED,
      { params: query }
    );
    return data;
  },

  /** POST /admin/production-batches/{id}/send-to-delivery (§14g). */
  async sendToDelivery(batchId: number): Promise<ProductionBatch> {
    const { data } = await adminApiClient.post<{
      data: { batch: ProductionBatch };
    }>(`${BATCHES}/${batchId}/send-to-delivery`);
    return data.data.batch;
  },

  /** GET /admin/production/barcode-report (§14i). */
  async getBarcodeReport(
    params?: BarcodeReportQueryParams
  ): Promise<BarcodeReportResponse> {
    const query = barcodeReportQuerySchema.parse(params ?? {});
    const { data } = await adminApiClient.get<BarcodeReportResponse>(
      BARCODE_REPORT,
      { params: query }
    );
    return data;
  },

  /** GET /admin/production/barcode-report/pdf (§14i). */
  async getBarcodeReportPdf(
    params?: BarcodeReportQueryParams
  ): Promise<Blob> {
    const query = barcodeReportQuerySchema.parse(params ?? {});
    const { data } = await adminApiClient.get(`${BARCODE_REPORT}/pdf`, {
      params: query,
      responseType: "blob",
    });
    return data;
  },
};
