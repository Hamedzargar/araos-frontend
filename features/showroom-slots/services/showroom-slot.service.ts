// features/showroom-slots/services/showroom-slot.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  ShowroomAvailabilityDay,
  ShowroomAvailabilityQueryParams,
  ShowroomSlot,
} from "../types";
import type { ShowroomSlotFormValues } from "../schemas/showroom-slot.schema";

const resourceService = createResourceService<
  ShowroomSlot,
  ShowroomSlotFormValues
>(`${ADMIN_API_PREFIX}/showroom-slots`, { unwrapKey: "showroom_slot" });

export const showroomSlotService = {
  ...resourceService,

  /** Bookable days (with their slots) starting from `from` (defaults to today). */
  async getAvailability(
    params?: ShowroomAvailabilityQueryParams
  ): Promise<ShowroomAvailabilityDay[]> {
    const { data } = await adminApiClient.get<{
      data: ShowroomAvailabilityDay[];
    }>(`${ADMIN_API_PREFIX}/showroom-slots/availability`, { params });
    return data.data;
  },
};
