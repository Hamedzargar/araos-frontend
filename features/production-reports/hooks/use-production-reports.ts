// features/production-reports/hooks/use-production-reports.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { PRODUCTION_BATCH_QUERY_KEYS } from "@/features/production-batches/hooks/use-production-batches";
import type { FinalizedBatchQueryParams } from "@/features/production-batches/types";
import { productionReportService } from "../services/production-report.service";

export const FINALIZED_BATCHES_QUERY_KEYS =
  createResourceKeys<FinalizedBatchQueryParams>("finalized-batches");

export function useFinalizedBatches(params?: FinalizedBatchQueryParams) {
  return useQuery({
    queryKey: FINALIZED_BATCHES_QUERY_KEYS.list(params),
    queryFn: () => productionReportService.getFinalizedBatches(params),
    placeholderData: keepPreviousData,
  });
}

export function useSendToDelivery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (batchId: number) =>
      productionReportService.sendToDelivery(batchId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: FINALIZED_BATCHES_QUERY_KEYS.all,
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
      });
    },
  });
}
