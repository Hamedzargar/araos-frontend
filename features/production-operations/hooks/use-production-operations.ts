// features/production-operations/hooks/use-production-operations.ts
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PRODUCTION_BATCH_QUERY_KEYS } from "@/features/production-batches/hooks/use-production-batches";
import type {
  BulkScrapPayload,
  CompleteBatchPayload,
  StopBatchPayload,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";
import { productionOperationService } from "../services/production-operation.service";

export function useProductionOperations() {
  const queryClient = useQueryClient();

  const invalidate = (batchId?: number) => {
    if (batchId) {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(batchId),
      });
    }
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
    });
  };

  const qcScan = useMutation({
    mutationFn: ({ batchId, barcode }: { batchId: number; barcode: string }) =>
      productionOperationService.qcScan(batchId, barcode),
    onSuccess: (_, { batchId }) => invalidate(batchId),
  });

  const stop = useMutation({
    mutationFn: ({
      batchId,
      payload,
    }: {
      batchId: number;
      payload: StopBatchPayload;
    }) => productionOperationService.stop(batchId, payload),
    onSuccess: (_, { batchId }) => invalidate(batchId),
  });

  const bulkScrap = useMutation({
    mutationFn: ({
      batchId,
      payload,
    }: {
      batchId: number;
      payload: BulkScrapPayload;
    }) => productionOperationService.bulkScrap(batchId, payload),
    onSuccess: (_, { batchId }) => invalidate(batchId),
  });

  const updateUnitStatus = useMutation({
    mutationFn: ({
      unitId,
      payload,
    }: {
      unitId: number;
      payload: UpdateUnitStatusPayload;
    }) => productionOperationService.updateUnitStatus(unitId, payload),
    onSuccess: () => invalidate(),
  });

  const completeBatch = useMutation({
    mutationFn: ({
      batchId,
      payload,
    }: {
      batchId: number;
      payload: CompleteBatchPayload;
    }) => productionOperationService.completeBatch(batchId, payload),
    onSuccess: (_, { batchId }) => invalidate(batchId),
  });

  return { qcScan, stop, bulkScrap, updateUnitStatus, completeBatch };
}
