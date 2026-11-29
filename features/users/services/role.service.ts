// features/users/services/role.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type {
  CreateRolePayload,
  ModulesResponse,
  PermissionCatalog,
  Role,
  RoleQueryParams,
  UpdateRolePayload,
} from "../types/user.types";

const ROLES = `${ADMIN_API_PREFIX}/roles`;
const PERMISSIONS = `${ADMIN_API_PREFIX}/permissions`;
const MODULES = `${ADMIN_API_PREFIX}/modules`;

function unwrapRole(payload: unknown): Role {
  const data = (payload as { data?: { role?: Role } } | null)?.data;
  return (data?.role ?? payload) as Role;
}

export const roleService = {
  /** GET /admin/modules — modules with their permissions (roles-permissions.md §1). */
  async getModules(): Promise<ModulesResponse> {
    const { data } = await adminApiClient.get<ModulesResponse>(MODULES);
    return { modules: data.modules ?? [] };
  },

  /** GET /admin/permissions — grouped permission catalog (roles-permissions.md §2). */
  async getPermissionCatalog(): Promise<PermissionCatalog> {
    const { data } = await adminApiClient.get<PermissionCatalog>(PERMISSIONS);
    return {
      groups: data.groups ?? [],
      permissions: data.permissions ?? [],
    };
  },

  /** GET /admin/roles — list roles (global + department). */
  async getRoles(params?: RoleQueryParams): Promise<PaginatedResponse<Role>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Role>>(ROLES, {
      params,
    });
    return data;
  },

  /** GET /admin/roles/{role} — role + permissions + counts. */
  async getRole(id: number): Promise<Role> {
    const { data } = await adminApiClient.get(`${ROLES}/${id}`);
    return unwrapRole(data);
  },

  /** POST /admin/roles — create a global or department-scoped role. */
  async createRole(payload: CreateRolePayload): Promise<Role> {
    const { data } = await adminApiClient.post(ROLES, payload);
    return unwrapRole(data);
  },

  /** PUT /admin/roles/{role} — update label/description/permissions. */
  async updateRole(id: number, payload: UpdateRolePayload): Promise<Role> {
    const { data } = await adminApiClient.put(`${ROLES}/${id}`, payload);
    return unwrapRole(data);
  },

  /** DELETE /admin/roles/{role} — 409 when assigned or super-admin. */
  async deleteRole(id: number): Promise<void> {
    await adminApiClient.delete(`${ROLES}/${id}`);
  },
};
