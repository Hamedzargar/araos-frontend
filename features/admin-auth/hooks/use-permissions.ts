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

export const SUPPLY_PERMISSIONS = {
  officer: "supply.officer",
  printedOfficer: "supply.printed-officer",
  manager: "supply.manager",
  printedManager: "supply.printed-manager",
} as const;

export interface SupplyAccess {
  isSuperAdmin: boolean;
  hasAny: boolean;
  isOfficer: boolean;
  isManager: boolean;
  /** Printed-only roles can only access printed items. */
  isPrintedOnly: boolean;
}

/** Supply-role access derived from the effective permissions payload. */
export function getSupplyAccess(
  payload: AdminPermissionsPayload | undefined
): SupplyAccess {
  const isSuperAdmin = payload?.is_super_admin ?? false;
  const permissions = payload?.permissions ?? [];
  const hasOfficer = permissions.includes(SUPPLY_PERMISSIONS.officer);
  const hasPrintedOfficer = permissions.includes(SUPPLY_PERMISSIONS.printedOfficer);
  const hasManager = permissions.includes(SUPPLY_PERMISSIONS.manager);
  const hasPrintedManager = permissions.includes(SUPPLY_PERMISSIONS.printedManager);
  const hasAny =
    hasOfficer || hasPrintedOfficer || hasManager || hasPrintedManager;
  const isOfficer = hasOfficer || hasPrintedOfficer;
  const isManager = hasManager || hasPrintedManager;
  const isPrintedOnly =
    !isSuperAdmin &&
    !hasOfficer &&
    !hasManager &&
    (hasPrintedOfficer || hasPrintedManager);
  return { isSuperAdmin, hasAny, isOfficer, isManager, isPrintedOnly };
}

/**
 * Supply-side actions on supply orders: legacy admins keep access, supply
 * managers are read-only, assigned officers can act.
 */
export function canActSupplyOrders(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  if (access.isSuperAdmin || !access.hasAny) return true;
  return access.isOfficer;
}

/**
 * Manager-only supply actions (delete supplier, change assigned admin /
 * printed flag, approval decisions, inquiry stage 1/3). Legacy admins keep
 * their existing behavior.
 */
export function canManageSupply(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  if (access.isSuperAdmin || !access.hasAny) return true;
  return access.isManager;
}

/** Officers can edit only their assigned suppliers; managers edit all/printed. */
export function canEditSupplierRecord(
  payload: AdminPermissionsPayload | undefined,
  supplier: { assigned_admin_id?: number | null } | null | undefined,
  currentAdminId: number | null | undefined
): boolean {
  const access = getSupplyAccess(payload);
  if (access.isSuperAdmin || !access.hasAny) return true;
  if (access.isManager) return true;
  if (access.isOfficer) {
    return (
      supplier?.assigned_admin_id != null &&
      supplier.assigned_admin_id === currentAdminId
    );
  }
  return false;
}

/** Officers cannot see approval requests at all; managers see all/printed. */
export function canViewApprovalRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  if (access.isSuperAdmin || !access.hasAny) return true;
  return access.isManager;
}

/** Convenience hook returning bound `can` / `canModule` / `canOwn`. */
export function useCan() {
  const { data } = usePermissions();
  const supplyAccess = getSupplyAccess(data);
  return {
    can: (permission: string) => can(data, permission),
    canModule: (moduleKey: string) => canModule(data, moduleKey),
    canOwn: (
      permission: string,
      createdBy: number | null | undefined,
      currentUserId: number | null | undefined
    ) => canOwn(data, permission, createdBy, currentUserId),
    isSuperAdmin: data?.is_super_admin ?? false,
    supplyAccess,
    canActSupplyOrders: canActSupplyOrders(data),
    canManageSupply: canManageSupply(data),
    canViewApprovalRequests: canViewApprovalRequests(data),
  };
}
