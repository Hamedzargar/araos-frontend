// features/warehouses/services/warehouse.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type { WarehouseFormValues } from "../schemas/warehouse.schema";
import type {
  AdjustStockPayload,
  Warehouse,
  WarehouseQueryParams,
  WarehouseStockItem,
  WarehouseStockQueryParams,
  WarehouseUpdatePayload,
  WarehouseUser,
  WarehouseUserQueryParams,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/warehouses`;
const STOCK = `${ADMIN_API_PREFIX}/warehouse-stock`;

/** Single-resource responses wrap the entity as `{ data: { warehouse } }`. */
function unwrapWarehouse(payload: unknown): Warehouse {
  const data = (payload as { data?: { warehouse?: Warehouse } } | null)?.data;
  return (data?.warehouse ?? payload) as Warehouse;
}

export const warehouseService = {
  /** GET /admin/warehouses — paginated list. */
  async getList(
    params?: WarehouseQueryParams
  ): Promise<PaginatedResponse<Warehouse>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Warehouse>>(
      BASE,
      { params }
    );
    return data;
  },

  /** GET /admin/warehouses/{id} — show. */
  async getById(id: number): Promise<Warehouse> {
    const { data } = await adminApiClient.get(`${BASE}/${id}`);
    return unwrapWarehouse(data);
  },

  /** POST /admin/warehouses — create. */
  async create(payload: WarehouseFormValues): Promise<Warehouse> {
    const { data } = await adminApiClient.post(BASE, payload);
    return unwrapWarehouse(data);
  },

  /** PUT /admin/warehouses/{id} — update (no `is_main`). */
  async update(id: number, payload: WarehouseUpdatePayload): Promise<Warehouse> {
    const { data } = await adminApiClient.put(`${BASE}/${id}`, payload);
    return unwrapWarehouse(data);
  },

  /** DELETE /admin/warehouses/{id} — 409 when main or in use. */
  async remove(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/${id}`);
  },

  /** GET /admin/warehouses/{id}/users — assigned admins. */
  async getUsers(
    id: number,
    params?: WarehouseUserQueryParams
  ): Promise<PaginatedResponse<WarehouseUser>> {
    const { data } = await adminApiClient.get<PaginatedResponse<WarehouseUser>>(
      `${BASE}/${id}/users`,
      { params }
    );
    return data;
  },

  /** POST /admin/warehouses/{id}/users — assign an existing admin. */
  async assignUser(id: number, adminId: number): Promise<WarehouseUser> {
    const { data } = await adminApiClient.post(`${BASE}/${id}/users`, {
      admin_id: adminId,
    });
    return (data as { data: { user: WarehouseUser } }).data.user;
  },

  /** DELETE /admin/warehouses/{id}/users/{admin} — unassign. */
  async unassignUser(id: number, adminId: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/${id}/users/${adminId}`);
  },

  /** GET /admin/warehouse-stock?warehouse_id= — items in a warehouse. */
  async getStock(
    params: WarehouseStockQueryParams
  ): Promise<PaginatedResponse<WarehouseStockItem>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<WarehouseStockItem>
    >(STOCK, { params });
    return data;
  },

  /** POST /admin/warehouse-stock/adjust — adjust on-hand. */
  async adjustStock(payload: AdjustStockPayload): Promise<void> {
    await adminApiClient.post(`${STOCK}/adjust`, payload);
  },
};
