// features/users/hooks/use-users.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Admin, AdminPermissions, AdminPickerItem, AdminQueryParams, Department, DepartmentDetail, Permission } from "../types/user.types";
import { AdminFormValues } from "../schemas/user.schema";

export interface AdminPickerQueryParams {
  search?: string;
  per_page?: number;
  same_department?: 1;
  supply_permission?: "officer" | "printed_officer";
  design_permission?: "manage";
  lead_permission?: "prospector";
  negotiator_permission?: "negotiator";
  crm_permission?: "specialist";
  crm_role?: "specialist";
}

/** Minimal admin picker (`GET /admin/admins/picker`, any authenticated admin). */
export function useAdminPicker(params?: AdminPickerQueryParams) {
  return useQuery({
    queryKey: ["admin-picker", params ?? {}],
    queryFn: async () => {
      const { data } = await adminApiClient.get<
        { data: AdminPickerItem[] } | AdminPickerItem[]
      >(`${ADMIN_API_PREFIX}/admins/picker`, { params });
      return Array.isArray(data) ? { data } : data;
    },
  });
}

export function useAdmins(params: AdminQueryParams) {
  return useQuery({
    queryKey: ["admins", params],
    queryFn: async () => {
      const { data } = await adminApiClient.get<{ data: Admin[]; meta: { total: number } }>(
        `${ADMIN_API_PREFIX}/admins`,
        { params }
      );
      return data;
    },
  });
}

/**
 * Server-side admin search for pickers (e.g. assigning a warehouse user).
 * Pass `sameDepartment` to restrict results to admins sharing at least one
 * department with the acting admin (`?same_department=1`).
 */
export async function searchAdmins(
  search: string,
  options?: { sameDepartment?: boolean }
): Promise<AdminPickerItem[]> {
  const { data } = await adminApiClient.get<
    { data: AdminPickerItem[] } | AdminPickerItem[]
  >(`${ADMIN_API_PREFIX}/admins/picker`, {
    params: {
      search: search || undefined,
      per_page: 20,
      ...(options?.sameDepartment ? { same_department: 1 } : {}),
    },
  });
  return Array.isArray(data) ? data : data.data ?? [];
}

export function useAdmin(id: number) {
  return useQuery({
    queryKey: ["admins", id],
    queryFn: async () => {
      const { data } = await adminApiClient.get<{ data: Admin }>(
        `${ADMIN_API_PREFIX}/admins/${id}`
      );
      return data.data;
    },
    enabled: !!id,
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const { data } = await adminApiClient.get<{ data: Department[] }>(
        `${ADMIN_API_PREFIX}/departments`
      );
      return data;
    },
  });
}

/** Department detail with roles[] and their users (roles-permissions.md §5). */
export function useDepartmentDetail(id: number, enabled = true) {
  return useQuery({
    queryKey: ["departments", id],
    queryFn: async () => {
      const { data } = await adminApiClient.get<{ data: DepartmentDetail }>(
        `${ADMIN_API_PREFIX}/departments/${id}`
      );
      return data.data;
    },
    enabled: enabled && !!id,
  });
}

export interface DepartmentPayload {
  name: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
}

export function useDepartmentMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["departments"] });

  const createDepartment = useMutation({
    mutationFn: async (payload: DepartmentPayload) => {
      const { data } = await adminApiClient.post(`${ADMIN_API_PREFIX}/departments`, payload);
      return data;
    },
    onSuccess: invalidate,
  });

  const updateDepartment = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: DepartmentPayload }) => {
      const { data } = await adminApiClient.put(`${ADMIN_API_PREFIX}/departments/${id}`, payload);
      return data;
    },
    onSuccess: invalidate,
  });

  const deleteDepartment = useMutation({
    mutationFn: async (id: number) => {
      await adminApiClient.delete(`${ADMIN_API_PREFIX}/departments/${id}`);
    },
    onSuccess: invalidate,
  });

  return { createDepartment, updateDepartment, deleteDepartment };
}

export function useRoles() {
  return useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      // Roles are static based on API: manager, specialist, viewer
      return { data: [
        { id: 1, name: "manager", label: "مدیر" },
        { id: 2, name: "specialist", label: "متخصص" },
        { id: 3, name: "viewer", label: "مشاهده‌کننده" },
      ]};
    },
  });
}

/** Fetches the list of permissions available for direct_permissions overrides. */
export function usePermissions() {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: async () => {
      const { data } = await adminApiClient.get<
        { data?: Permission[]; permissions?: Permission[] }
      >(`${ADMIN_API_PREFIX}/permissions`);
      // Backend wraps the list under `permissions`; accept `data` as a fallback.
      return { data: data.permissions ?? data.data ?? [] };
    },
  });
}

/** Fetches an admin's custom (direct) and inherited (role) permissions. */
export function useAdminPermissions(id: number) {
  return useQuery({
    queryKey: ["admins", id, "permissions"],
    queryFn: async () => {
      const { data } = await adminApiClient.get<AdminPermissions>(
        `${ADMIN_API_PREFIX}/admins/${id}/permissions`
      );
      return data;
    },
    enabled: !!id,
  });
}

export function useAdminPermissionMutations() {
  const queryClient = useQueryClient();

  const invalidate = (id: number) =>
    queryClient.invalidateQueries({ queryKey: ["admins", id, "permissions"] });

  const savePermissions = useMutation({
    mutationFn: async ({ id, direct_permissions }: { id: number; direct_permissions: string[] }) => {
      const { data } = await adminApiClient.put(
        `${ADMIN_API_PREFIX}/admins/${id}/permissions`,
        { direct_permissions }
      );
      return data;
    },
    onSuccess: (_data, variables) => invalidate(variables.id),
  });

  const syncPermissions = useMutation({
    mutationFn: async (id: number) => {
      const { data } = await adminApiClient.post(
        `${ADMIN_API_PREFIX}/admins/${id}/permissions/sync`
      );
      return data;
    },
    onSuccess: (_data, id) => invalidate(id),
  });

  return { savePermissions, syncPermissions };
}

export function useAdminMutations() {
  const queryClient = useQueryClient();

  const createAdmin = useMutation({
    mutationFn: async (payload: AdminFormValues) => {
      const { data } = await adminApiClient.post(`${ADMIN_API_PREFIX}/admins`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });

  const updateAdmin = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: AdminFormValues }) => {
      const { data } = await adminApiClient.put(`${ADMIN_API_PREFIX}/admins/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });

  const suspendAdmin = useMutation({
    mutationFn: async (id: number) => {
      await adminApiClient.post(`${ADMIN_API_PREFIX}/admins/${id}/toggle-active`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });

  const activateAdmin = useMutation({
    mutationFn: async (id: number) => {
      await adminApiClient.post(`${ADMIN_API_PREFIX}/admins/${id}/toggle-active`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });

  const deleteAdmin = useMutation({
    mutationFn: async (id: number) => {
      await adminApiClient.delete(`${ADMIN_API_PREFIX}/admins/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });

  return {
    createAdmin,
    updateAdmin,
    suspendAdmin,
    activateAdmin,
    deleteAdmin,
  };
}