"use client";

// features/users/hooks/use-roles.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { roleService } from "../services/role.service";
import type {
  CreateRolePayload,
  RoleQueryParams,
  UpdateRolePayload,
} from "../types/user.types";

export const ROLE_QUERY_KEYS = {
  all: ["roles"] as const,
  lists: () => [...ROLE_QUERY_KEYS.all, "list"] as const,
  list: (params?: RoleQueryParams) =>
    [...ROLE_QUERY_KEYS.lists(), params ?? {}] as const,
  detail: (id: number) => [...ROLE_QUERY_KEYS.all, "detail", id] as const,
  catalog: ["permission-catalog"] as const,
  modules: ["admin-modules"] as const,
};

/** Modules + their permissions for the role editor. */
export function useModules() {
  return useQuery({
    queryKey: ROLE_QUERY_KEYS.modules,
    queryFn: () => roleService.getModules(),
    staleTime: 1000 * 60 * 10,
  });
}

/** Grouped permission catalog for the role editor. */
export function usePermissionCatalog() {
  return useQuery({
    queryKey: ROLE_QUERY_KEYS.catalog,
    queryFn: () => roleService.getPermissionCatalog(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useRoles(params?: RoleQueryParams) {
  return useQuery({
    queryKey: ROLE_QUERY_KEYS.list(params),
    queryFn: () => roleService.getRoles(params),
    placeholderData: keepPreviousData,
  });
}

export function useRole(id: number) {
  return useQuery({
    queryKey: ROLE_QUERY_KEYS.detail(id),
    queryFn: () => roleService.getRole(id),
    enabled: !!id,
  });
}

export function useRoleMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEYS.all });

  const create = useMutation({
    mutationFn: (payload: CreateRolePayload) => roleService.createRole(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateRolePayload }) =>
      roleService.updateRole(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => roleService.deleteRole(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
