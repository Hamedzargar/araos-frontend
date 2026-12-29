// features/operation-bundles/services/operation-bundle.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type {
  OperationBundle,
  OperationBundleListItem,
  OperationBundleQueryParams,
  OperationBundleStats,
  UpdateOperationBundlePayload,
} from "../types";

export const operationBundleService = {
  /** GET /admin/operation/bundles */
  async getList(
    params?: OperationBundleQueryParams
  ): Promise<PaginatedResponse<OperationBundleListItem>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<OperationBundleListItem>
    >(`${ADMIN_API_PREFIX}/operation/bundles`, { params });
    return data;
  },

  /** sady: GET /admin/operation/bundles/stats */
  async getStats(): Promise<OperationBundleStats> {
    const { data } = await adminApiClient.get<{ data: OperationBundleStats }>(
      `${ADMIN_API_PREFIX}/operation/bundles/stats`
    );
    return data.data;
  },

  /** GET /admin/operation/bundles/{bundle} */
  async getById(id: number): Promise<OperationBundle> {
    const { data } = await adminApiClient.get<{ bundle: OperationBundle }>(
      `${ADMIN_API_PREFIX}/operation/bundles/${id}`
    );
    return data.bundle;
  },

  /** PUT /admin/operation/bundles/{bundle} */
  async update(
    id: number,
    payload: UpdateOperationBundlePayload
  ): Promise<OperationBundle> {
    const { data } = await adminApiClient.put<{ bundle: OperationBundle }>(
      `${ADMIN_API_PREFIX}/operation/bundles/${id}`,
      payload
    );
    return data.bundle;
  },
};
