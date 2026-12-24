// features/production-operations/hooks/use-production-operations.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PRODUCTION_BATCH_QUERY_KEYS } from "@/features/production-batches/hooks/use-production-batches";
import { PRODUCTION_MONITORING_QUERY_KEYS } from "@/features/production-monitoring/hooks/use-production-monitoring";
import { FINALIZED_BATCHES_QUERY_KEYS } from "@/features/production-reports/hooks/use-production-reports";
import { PRODUCTION_SLOT_QUERY_KEYS } from "@/features/production-slots/hooks/use-production-slots";
import type {
  BulkScrapPayload,
  CompleteBatchPayload,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";
import type { TotalStopPayload } from "../types";
import { productionOperationService } from "../services/production-operation.service";

export const PRODUCTION_STOP_QUERY_KEYS = {
  reasons: ["production-stop-reasons"] as const,
  active: ["production-active-stop"] as const,
};

export function useProductionStopReasons() {
  return useQuery({
    queryKey: PRODUCTION_STOP_QUERY_KEYS.reasons,
    queryFn: () => productionOperationService.getStopReasons(),
  });
}

export function useActiveProductionStop(enabled = true) {
  return useQuery({
    queryKey: PRODUCTION_STOP_QUERY_KEYS.active,
    queryFn: () => productionOperationService.getActiveStop(),
    enabled,
  });
}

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
    queryClient.invalidateQueries({
      queryKey: FINALIZED_BATCHES_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_MONITORING_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: PRODUCTION_SLOT_QUERY_KEYS.all,
    });
  };

  const qcScan = useMutation({
    mutationFn: ({ batchId, barcode }: { batchId: number; barcode: string }) =>
      productionOperationService.qcScan(batchId, barcode),
    onSuccess: (_, { batchId }) => invalidate(batchId),
  });

  const qcScanAll = useMutation({
    mutationFn: (batchId: number) =>
      productionOperationService.qcScanAll(batchId),
    onSuccess: (_, batchId) => invalidate(batchId),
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

  const resolveScrapRequest = useMutation({
    mutationFn: (requestId: number) =>
      productionOperationService.resolveScrapRequest(requestId),
    onSuccess: () => invalidate(),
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

  const startBatch = useMutation({
    mutationFn: (batchId: number) =>
      productionOperationService.startBatch(batchId),
    onSuccess: (_, batchId) => invalidate(batchId),
  });

  const stopProduction = useMutation({
    mutationFn: (payload: TotalStopPayload) =>
      productionOperationService.stopProduction(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_STOP_QUERY_KEYS.active,
      });
      invalidate();
    },
  });

  const resumeProduction = useMutation({
    mutationFn: (stopId: number) =>
      productionOperationService.resumeProduction(stopId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_STOP_QUERY_KEYS.active,
      });
      invalidate();
    },
  });

  return {
    qcScan,
    qcScanAll,
    bulkScrap,
    resolveScrapRequest,
    updateUnitStatus,
    completeBatch,
    startBatch,
    stopProduction,
    resumeProduction,
  };
}
