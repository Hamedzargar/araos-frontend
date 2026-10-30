// features/production-slots/services/production-slot.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  OpenShiftPayload,
  ProductionConfig,
  ProductionSlot,
  ProductionSlotQueryParams,
  UpdateShiftPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/production-slots`;
const CONFIG = `${ADMIN_API_PREFIX}/production/config`;

/** Create/update responses wrap the entity as `{ data: { slot } }`. */
function unwrapSlot(payload: unknown): ProductionSlot {
  const data = (payload as { data?: { slot?: ProductionSlot } } | null)?.data;
  return (data?.slot ?? payload) as ProductionSlot;
}

export const productionSlotService = {
  /** GET /admin/production-slots — paginated slots for a date range. */
  async getList(
    params?: ProductionSlotQueryParams
  ): Promise<PaginatedResponse<ProductionSlot>> {
    const { data } = await adminApiClient.get<PaginatedResponse<ProductionSlot>>(
      BASE,
      { params }
    );
    return data;
  },

  /** GET /admin/production/config — shift windows + capacity rates. */
  async getConfig(): Promise<ProductionConfig> {
    const { data } = await adminApiClient.get<{ data: ProductionConfig }>(
      CONFIG
    );
    return data.data;
  },

  /** POST /admin/production-slots — open a shift. */
  async open(payload: OpenShiftPayload): Promise<ProductionSlot> {
    const { data } = await adminApiClient.post(BASE, payload);
    return unwrapSlot(data);
  },

  /** PUT /admin/production-slots/{id} — update headcount/status. */
  async update(
    id: number,
    payload: UpdateShiftPayload
  ): Promise<ProductionSlot> {
    const { data } = await adminApiClient.put(`${BASE}/${id}`, payload);
    return unwrapSlot(data);
  },
};
