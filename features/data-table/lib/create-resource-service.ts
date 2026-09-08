// features/data-table/lib/create-resource-service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import {
  DataTableQueryParams,
  PaginatedResponse,
} from "../types";

export interface ResourceServiceOptions<TPayload> {
  /** Endpoint returning soft-deleted rows; defaults to `${basePath}/trashed`. */
  trashedPath?: string;
  /** Hook to reshape form values before they hit the API. */
  transformPayload?: (payload: TPayload) => unknown;
  /**
   * Key of the entity inside create/update envelopes, e.g. `product` for
   * `{ message, product }`. Show endpoints return the resource directly.
   */
  unwrapKey?: string;
}

function unwrapEntity(payload: unknown, unwrapKey?: string): unknown {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (unwrapKey && record[unwrapKey] !== undefined) return record[unwrapKey];
    if (record.data !== undefined) return record.data;
  }
  return payload;
}

/**
 * Factory for the standard Laravel CRUD surface:
 *   GET    {basePath}           (paginated list)
 *   GET    {basePath}/{id}      (returns the resource directly)
 *   POST   {basePath}           (returns { message, <unwrapKey>: resource })
 *   PUT    {basePath}/{id}      (returns { message, <unwrapKey>: resource })
 *   DELETE {basePath}/{id}
 *
 * Endpoints that deviate from these conventions can be overridden per key.
 */
export function createResourceService<TData, TPayload = unknown>(
  basePath: string,
  options?: ResourceServiceOptions<TPayload>
) {
  const trashEndpoint = options?.trashedPath ?? `${basePath}/trashed`;
  const transformPayload = options?.transformPayload;
  const unwrapKey = options?.unwrapKey;
  const prepare = (payload: TPayload) =>
    transformPayload ? transformPayload(payload) : payload;

  return {
    async getList(
      params?: DataTableQueryParams
    ): Promise<PaginatedResponse<TData>> {
      const { data } = await adminApiClient.get<PaginatedResponse<TData>>(
        basePath,
        { params }
      );
      return data;
    },

    async getTrashedList(
      params?: DataTableQueryParams
    ): Promise<PaginatedResponse<TData>> {
      const { data } = await adminApiClient.get<PaginatedResponse<TData>>(
        trashEndpoint,
        { params }
      );
      return data;
    },

    async getById(id: number): Promise<TData> {
      const { data } = await adminApiClient.get<unknown>(
        `${basePath}/${id}`
      );
      return unwrapEntity(data) as TData;
    },

    async create(payload: TPayload): Promise<TData> {
      const { data } = await adminApiClient.post<unknown>(
        basePath,
        prepare(payload)
      );
      return unwrapEntity(data, unwrapKey) as TData;
    },

    async update(id: number, payload: TPayload): Promise<TData> {
      const { data } = await adminApiClient.put<unknown>(
        `${basePath}/${id}`,
        prepare(payload)
      );
      return unwrapEntity(data, unwrapKey) as TData;
    },

    async remove(id: number): Promise<void> {
      await adminApiClient.delete(`${basePath}/${id}`);
    },

    async restore(id: number): Promise<void> {
      await adminApiClient.post(`${basePath}/${id}/restore`);
    },

    async forceDelete(id: number): Promise<void> {
      await adminApiClient.delete(`${basePath}/${id}/force-delete`);
    },
  };
}

export type ResourceService<TData, TPayload = unknown> = ReturnType<
  typeof createResourceService<TData, TPayload>
>;