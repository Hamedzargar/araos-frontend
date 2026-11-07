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
import type {
  BarcodeReportQueryParams,
  FinalizedBatchQueryParams,
} from "@/features/production-batches/types";
import { productionReportService } from "../services/production-report.service";

export const FINALIZED_BATCHES_QUERY_KEYS =
  createResourceKeys<FinalizedBatchQueryParams>("finalized-batches");
export const BARCODE_REPORT_QUERY_KEYS =
  createResourceKeys<BarcodeReportQueryParams>("barcode-report");

export function useFinalizedBatches(params?: FinalizedBatchQueryParams) {
  return useQuery({
    queryKey: FINALIZED_BATCHES_QUERY_KEYS.list(params),
    queryFn: () => productionReportService.getFinalizedBatches(params),
    placeholderData: keepPreviousData,
  });
}

export function useBarcodeReport(params?: BarcodeReportQueryParams) {
  return useQuery({
    queryKey: BARCODE_REPORT_QUERY_KEYS.list(params),
    queryFn: () => productionReportService.getBarcodeReport(params),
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

export function useBarcodeReportPdf() {
  return useMutation({
    mutationFn: (params?: BarcodeReportQueryParams) =>
      productionReportService.getBarcodeReportPdf(params),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
  });
}
