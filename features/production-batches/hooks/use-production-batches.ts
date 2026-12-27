"use client";

// features/production-batches/hooks/use-production-batches.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { PRODUCTION_SLOT_QUERY_KEYS } from "@/features/production-slots/hooks/use-production-slots";
import { productionBatchService } from "../services/production-batch.service";
import type {
  ApproveBatchItemsPayload,
  ProductionBatchQueryParams,
  SplitBatchPayload,
} from "../types";

export const PRODUCTION_BATCH_QUERY_KEYS =
  createResourceKeys<ProductionBatchQueryParams>("production-batches");

export function useProductionBatches(params?: ProductionBatchQueryParams) {
  return useQuery({
    queryKey: PRODUCTION_BATCH_QUERY_KEYS.list(params),
    queryFn: () => productionBatchService.getList(params),
    placeholderData: keepPreviousData,
  });
}

// sady: آمار وضعیت‌ها برای کارت‌های صفحه لیست تحویل اقلام BOM
export function useProductionBatchStats() {
  return useQuery({
    queryKey: [...PRODUCTION_BATCH_QUERY_KEYS.all, "stats"],
    queryFn: () => productionBatchService.getStats(),
  });
}

export function useProductionBatch(id: number) {
  return useQuery({
    queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(id),
    queryFn: () => productionBatchService.getById(id),
    enabled: !!id,
    // Keep `elapsed_seconds` fresh while the batch is running; it freezes on
    // pause/stop/complete, so polling can stop once the status changes.
    refetchInterval: (query) =>
      query.state.data?.status === "started" ? 15_000 : false,
  });
}

/** Approve the batch's BOM items (§14b.1). */
export function useApproveBatchItems() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ApproveBatchItemsPayload;
    }) => productionBatchService.approveItems(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
      });
    },
  });
}

/** Fetch the package barcode PDF and open it in a new tab (§14b). */
export function useBatchBarcodes() {
  return useMutation({
    mutationFn: (id: number) => productionBatchService.getBarcodes(id),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
  });
}

/** Assign the production line (§14b). */
export function useAssignBatchLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      productionLine,
    }: {
      id: number;
      productionLine: number;
    }) =>
      productionBatchService.assignLine(id, {
        production_line: productionLine,
      }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
      });
    },
  });
}

/** Start production for a batch (§14b.2). */
export function useStartBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productionBatchService.start(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
      });
    },
  });
}

/** Split a partially done batch into a completed original + a new manual batch (§2.7). */
export function useSplitBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SplitBatchPayload;
    }) => productionBatchService.split(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_BATCH_QUERY_KEYS.all,
      });
      queryClient.invalidateQueries({
        queryKey: PRODUCTION_SLOT_QUERY_KEYS.all,
      });
    },
  });
}
