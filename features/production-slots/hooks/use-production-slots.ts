// features/production-slots/hooks/use-production-slots.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { productionSlotService } from "../services/production-slot.service";
import type {
  OpenShiftPayload,
  ProductionSlotQueryParams,
  UpdateShiftPayload,
} from "../types";

export const PRODUCTION_SLOT_QUERY_KEYS =
  createResourceKeys<ProductionSlotQueryParams>("production-slots");

const PRODUCTION_CONFIG_QUERY_KEY = ["production-config"] as const;

/** Shift windows + capacity rates (static config, cached for the session). */
export function useProductionConfig() {
  return useQuery({
    queryKey: PRODUCTION_CONFIG_QUERY_KEY,
    queryFn: () => productionSlotService.getConfig(),
    staleTime: Infinity,
  });
}

export function useProductionSlots(params?: ProductionSlotQueryParams) {
  return useQuery({
    queryKey: PRODUCTION_SLOT_QUERY_KEYS.list(params),
    queryFn: () => productionSlotService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useProductionSlotMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: PRODUCTION_SLOT_QUERY_KEYS.all });

  const openShift = useMutation({
    mutationFn: (payload: OpenShiftPayload) => productionSlotService.open(payload),
    onSuccess: invalidate,
  });

  const updateShift = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateShiftPayload }) =>
      productionSlotService.update(id, payload),
    onSuccess: invalidate,
  });

  return { openShift, updateShift };
}
