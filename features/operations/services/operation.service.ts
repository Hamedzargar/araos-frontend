// features/operations/services/operation.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Operation, OperationGroup } from "../types";
import { OperationFormValues, OperationGroupFormValues } from "../schemas/operation.schema";
import {
  BulkPriceUpdatePayload,
  DeactivateGroupPayload,
} from "../types";

export const operationService = createResourceService<
  Operation,
  OperationFormValues
>(`${ADMIN_API_PREFIX}/operations`, { unwrapKey: "operation" });

export const operationGroupService = {
  async getGroups(): Promise<OperationGroup[]> {
    const { data } = await adminApiClient.get<OperationGroup[] | { data: OperationGroup[] }>(
      `${ADMIN_API_PREFIX}/operations/groups`
    );
    return Array.isArray(data) ? data : data.data;
  },

  async createGroup(payload: OperationGroupFormValues): Promise<OperationGroup> {
    const { data } = await adminApiClient.post<OperationGroup | { data: OperationGroup }>(
      `${ADMIN_API_PREFIX}/operations/groups`,
      payload
    );
    return (data as { data?: OperationGroup }).data ?? (data as OperationGroup);
  },

  /** POST /admin/operations/groups/{id}/deactivate */
  async deactivateGroup(id: number, payload: DeactivateGroupPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/operations/groups/${id}/deactivate`,
      payload
    );
  },
};

/** POST /admin/operations/bulk-update-price */
export async function bulkUpdatePrice(
  payload: BulkPriceUpdatePayload
): Promise<void> {
  await adminApiClient.post(`${ADMIN_API_PREFIX}/operations/bulk-update-price`, payload);
}