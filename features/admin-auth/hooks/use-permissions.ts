"use client";

// features/admin-auth/hooks/use-permissions.ts
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";
import {
  adminAuthService,
  type AdminPermissionsPayload,
} from "../services/admin-auth.service";

export const ADMIN_PERMISSIONS_QUERY_KEY = ["admin-permissions"] as const;

/** Effective access for the logged-in admin (roles-permissions.md §4). */
export function usePermissions() {
  const hasToken = !!Cookies.get(ADMIN_AUTH_COOKIE);
  return useQuery<AdminPermissionsPayload>({
    queryKey: ADMIN_PERMISSIONS_QUERY_KEY,
    queryFn: adminAuthService.getPermissions,
    enabled: hasToken,
    staleTime: 1000 * 60 * 15,
    retry: false,
  });
}

/**
 * Action check (roles-permissions.md §7):
 * `permissions.includes(permission)` OR `permissions.includes(permission + '.own')`.
 */
export function can(
  payload: AdminPermissionsPayload | undefined,
  permission: string
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  const permissions = payload.permissions ?? [];
  return (
    permissions.includes(permission) ||
    permissions.includes(`${permission}.own`)
  );
}

/** Menu/section gate: the module must be in the admin's `modules`. */
export function canModule(
  payload: AdminPermissionsPayload | undefined,
  moduleKey: string
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  return (payload.modules ?? []).includes(moduleKey);
}

/**
 * `.own` action check: full permission → true; otherwise the `.own` permission
 * AND the record must belong to the current admin.
 */
export function canOwn(
  payload: AdminPermissionsPayload | undefined,
  permission: string,
  createdBy: number | null | undefined,
  currentUserId: number | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  const permissions = payload.permissions ?? [];
  if (permissions.includes(permission)) return true;
  return (
    permissions.includes(`${permission}.own`) &&
    createdBy != null &&
    createdBy === currentUserId
  );
}

/** Convenience hook returning bound `can` / `canModule` / `canOwn`. */
export function useCan() {
  const { data } = usePermissions();
  return {
    can: (permission: string) => can(data, permission),
    canModule: (moduleKey: string) => canModule(data, moduleKey),
    canOwn: (
      permission: string,
      createdBy: number | null | undefined,
      currentUserId: number | null | undefined
    ) => canOwn(data, permission, createdBy, currentUserId),
    isSuperAdmin: data?.is_super_admin ?? false,
  };
}
