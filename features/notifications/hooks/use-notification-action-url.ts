"use client";

// features/notifications/hooks/use-notification-action-url.ts
import { useCallback, useMemo } from "react";
import { usePermissions } from "@/features/admin-auth/hooks/use-permissions";
import type { AdminPermissionsPayload } from "@/features/admin-auth/services/admin-auth.service";
import {
  NotificationItem,
  NotificationRoleAccess,
  notificationActionUrl,
} from "../types";

function includesAny(
  payload: AdminPermissionsPayload | undefined,
  permissions: string[]
): boolean {
  const granted = payload?.permissions ?? [];
  return permissions.some((permission) => granted.includes(permission));
}

/**
 * Resolves the notification click-through route for the current admin's role
 * groups (docs/notifications.md §"Action URLs and role-specific routing").
 * Super-admins carry `permissions: ["*"]` and fall back to the backend's
 * default `action_url`.
 */
export function useNotificationActionUrl() {
  const { data: permissions } = usePermissions();

  const roleAccess = useMemo<NotificationRoleAccess>(
    () => ({
      sales: includesAny(permissions, [
        "sales.leads.negotiate",
        "sales.leads.super-negotiator",
        "sales.pre-invoices.view",
        "sales.pre-invoices.manage",
        "sales.invoices.view",
        "sales.invoices.manage",
        "sales.coupons.view",
        "sales.coupons.manage",
      ]),
      supply: includesAny(permissions, [
        "supply.officer",
        "supply.printed-officer",
        "supply.manager",
        "supply.printed-manager",
      ]),
      sale: includesAny(permissions, [
        "sales.price-inquiries.view",
        "sales.price-inquiries.manage",
        "sales.pre-invoices.view",
        "sales.pre-invoices.manage",
        "sales.invoices.view",
        "sales.invoices.manage",
        "sales.credits.view",
        "sales.credits.manage",
      ]),
      finance: includesAny(permissions, [
        "finance.pre-invoices.view",
        "finance.pre-invoices.manage",
        "finance.payments.view",
        "finance.payments.manage",
        "finance.credits.view",
        "finance.credits.manage",
        "finance.supply-order-payment-requests.view",
        "finance.supply-order-payment-requests.manage",
        "finance.supply-order-payment-orders.view",
        "finance.supply-order-payment-orders.manage",
        "finance.supply-order-payment-orders.pay",
      ]),
      warehouse: includesAny(permissions, [
        "warehouses.view",
        "warehouses.manage",
        "warehouses.manage.own",
      ]),
      delivery: includesAny(permissions, [
        "production.deliveries.view",
        "production.deliveries.manage",
      ]),
      operations: includesAny(permissions, [
        "operation-decisions.view",
        "operation-decisions.manage",
      ]),
      design: includesAny(permissions, [
        "design-projects.view",
        "design-projects.manage",
        "design-projects.manage.own",
      ]),
      productionOperations:
        permissions?.is_super_admin === true ||
        includesAny(permissions, ["production.operations.manage"]),
    }),
    [permissions]
  );

  return useCallback(
    (notification: NotificationItem) =>
      notificationActionUrl(notification, roleAccess),
    [roleAccess]
  );
}