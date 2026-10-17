// features/showroom-slots/hooks/use-showroom-slots.ts
import { useQuery } from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { showroomSlotService } from "../services/showroom-slot.service";
import type {
  ShowroomAvailabilityQueryParams,
  ShowroomSlotQueryParams,
} from "../types";

export const SHOWROOM_SLOT_QUERY_KEYS =
  createResourceKeys<ShowroomSlotQueryParams>("showroom-slots");

const showroomSlotHooks = createResourceHooks({
  keys: SHOWROOM_SLOT_QUERY_KEYS,
  service: showroomSlotService,
});

export function useShowroomSlots(params?: ShowroomSlotQueryParams) {
  return showroomSlotHooks.useList(params);
}

export function useShowroomAvailability(
  params?: ShowroomAvailabilityQueryParams
) {
  return useQuery({
    queryKey: [
      ...SHOWROOM_SLOT_QUERY_KEYS.all,
      "availability",
      params ?? {},
    ] as const,
    queryFn: () => showroomSlotService.getAvailability(params),
  });
}

export function useShowroomSlotMutations() {
  return showroomSlotHooks.useMutations();
}
