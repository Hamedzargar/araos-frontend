// features/production-reports/services/production-report.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  FinalizedBatch,
  FinalizedBatchQueryParams,
  ProductionBatch,
} from "@/features/production-batches/types";
import { finalizedBatchQuerySchema } from "../schemas/production-report.schema";

const FINALIZED = `${ADMIN_API_PREFIX}/production/finalized-batches`;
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
};
