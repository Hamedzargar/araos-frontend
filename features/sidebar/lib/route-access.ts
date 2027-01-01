import {
  ROUTE_MODULES,
  ROUTE_PERMISSIONS,
} from "../config/navigation";
import {
  can,
  canAccessCrmLeadCartable,
  canAccessMarketingCartable,
  canAccessSalesMeetingsMy,
  canAny,
  canModule,
  getSupplyAccess,
} from "@/features/admin-auth/hooks/use-permissions";
import type { AdminPermissionsPayload } from "@/features/admin-auth/services/admin-auth.service";

/** Routes where supply-role permissions take precedence over module gates. */
export const SUPPLY_ROLE_ROUTES = new Set([
  "/dashboard/suppliers",
  "/dashboard/inquiries",
  "/dashboard/supply-orders",
  "/dashboard/supplier-accounting",
]);

/** Lead pool routes are permission-gated even without the marketing module. */
export const LEAD_POOL_ROUTES = new Set([
  "/dashboard/marketing/pool",
  "/dashboard/marketing/cold-pool",
]);

/** sady: استخر خاموش فقط با دسترسی مخصوص سرپرست تیم مارکتینگ */
export const DEATH_POOL_ROUTES = new Set([
  "/dashboard/marketing/death-pool",
]);

const LEAD_CONTROL_ROUTES = [
  "/dashboard/marketing/leads",
];

/** Permissions that grant access to the shared lead control-center page. */
const LEAD_CONTROL_PERMISSIONS = [
  "marketing.leads.view",
  "marketing.leads.pools.view",
  "marketing.leads.prospector",
  "marketing.leads.prospector-head",
  "marketing.leads.prospector-manager",
  "crm.leads.cartable.view",
  "crm.leads.cartable.manage",
  "crm.leads.cartable.manage.own",
];

function matches(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** Longest matching route key (supports nested/dynamic paths). */
function resolveKey(pathname: string, keys: string[]): string | undefined {
  let best: string | undefined;
  for (const key of keys) {
    if (matches(pathname, key) && (!best || key.length > best.length)) {
      best = key;
    }
  }
  return best;
}

/**
 * Route-level access check mirroring the sidebar visibility rules.
 * Unmapped routes (dashboard, notifications, insights, ...) are allowed and
 * remain protected by the backend.
 */
export function canAccessRoute(
  payload: AdminPermissionsPayload | undefined,
  pathname: string
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;

  const supplyAccess = getSupplyAccess(payload);

  // roles-permissions.md §7: role-based cartable gates (super-admin already
  // bypassed above). Blocks both the menu item and direct navigation.
  if (
    matches(pathname, "/dashboard/marketing/cartable") &&
    !canAccessMarketingCartable(payload)
  ) {
    return false;
  }
  if (
    matches(pathname, "/dashboard/sales/meetings") &&
    !canAccessSalesMeetingsMy(payload)
  ) {
    return false;
  }
  if (
    matches(pathname, "/dashboard/crm/leads") &&
    !canAccessCrmLeadCartable(payload)
  ) {
    return false;
  }

  // sady: مدیر فروش به همان صفحه Cold pool مارکتینگ دسترسی دارد
  if (
    matches(pathname, "/dashboard/marketing/cold-pool") &&
    can(payload, "sales.leads.super-negotiator")
  ) {
    return true;
  }

  if (matches(pathname, "/dashboard/approval-requests")) {
    if (can(payload, "approvals.view")) return true;
    return supplyAccess.hasAny ? supplyAccess.isManager : false;
  }

  if (matches(pathname, "/dashboard/price-inquiries")) {
    if (supplyAccess.hasAny || supplyAccess.isSuperAdmin) return true;
  }

  if (
    LEAD_CONTROL_ROUTES.some((route) => matches(pathname, route)) &&
    canAny(payload, LEAD_CONTROL_PERMISSIONS)
  ) {
    return true;
  }

  if (
    [...DEATH_POOL_ROUTES].some((route) => matches(pathname, route)) &&
    canAny(payload, [
      "marketing.leads.death-pool.view",
      "marketing.leads.death-pool.manage",
    ])
  ) {
    return true;
  }

  if (
    matches(pathname, "/dashboard/crm/cold-pool") &&
    canAny(payload, ["crm.leads.pools.view", "crm.leads.pools.manage"])
  ) {
    return true;
  }

  if (
    [...LEAD_POOL_ROUTES].some((route) => matches(pathname, route)) &&
    can(payload, "marketing.leads.pools.view")
  ) {
    return true;
  }

  if (
    [...SUPPLY_ROLE_ROUTES].some((route) => matches(pathname, route)) &&
    supplyAccess.hasAny
  ) {
    return true;
  }

  const moduleKey = resolveKey(pathname, Object.keys(ROUTE_MODULES));
  if (moduleKey && !canModule(payload, ROUTE_MODULES[moduleKey])) {
    return false;
  }

  const permissionKey = resolveKey(pathname, Object.keys(ROUTE_PERMISSIONS));
  if (permissionKey) {
    const permission = ROUTE_PERMISSIONS[permissionKey];
    const allowedByPermission = Array.isArray(permission)
      ? canAny(payload, permission)
      : can(payload, permission);
    if (!allowedByPermission) return false;
  }

  return true;
}
