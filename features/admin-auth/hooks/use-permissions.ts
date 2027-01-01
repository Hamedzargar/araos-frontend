"use client";

// features/admin-auth/hooks/use-permissions.ts
import { useQuery } from "@tanstack/react-query";
import {
  adminAuthService,
  type AdminPermissionsPayload,
} from "../services/admin-auth.service";
import { useHasToken } from "./use-has-token";

export const ADMIN_PERMISSIONS_QUERY_KEY = ["admin-permissions"] as const;

/** Effective access for the logged-in admin (roles-permissions.md §4). */
export function usePermissions() {
  const hasToken = useHasToken();
  return useQuery<AdminPermissionsPayload>({
    queryKey: ADMIN_PERMISSIONS_QUERY_KEY,
    queryFn: adminAuthService.getPermissions,
    enabled: hasToken === true,
    staleTime: 0,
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

/** True when the admin has any of the given permissions (or is super-admin). */
export function canAny(
  payload: AdminPermissionsPayload | undefined,
  permissions: string[]
): boolean {
  return permissions.some((permission) => can(payload, permission));
}

/** Exact permission check (does not treat `manage` as implying `manage.own`). */
export function hasPermission(
  payload: AdminPermissionsPayload | undefined,
  permission: string
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  return (payload.permissions ?? []).includes(permission);
}

/** True when the admin has any of the given global role slugs. */
export function hasAnyRole(
  payload: AdminPermissionsPayload | undefined,
  roles: string[]
): boolean {
  if (!payload) return false;
  const adminRoles = payload.roles ?? [];
  return roles.some((role) => adminRoles.includes(role));
}

/** Product create permission (`products.manage` or `products.manage.own`). */
export function canCreateProduct(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "products.manage") ||
    hasPermission(payload, "products.manage.own")
  );
}

/** Product record management: manage all, or manage own (`created_by`). */
export function canManageProductRecord(
  payload: AdminPermissionsPayload | undefined,
  product: { created_by?: number | null } | null | undefined,
  currentAdminId: number | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "products.manage")) return true;
  if (hasPermission(payload, "products.manage.own")) {
    return (
      product?.created_by != null && product.created_by === currentAdminId
    );
  }
  return false;
}

/**
 * Supplier inquiry preference toggle: supply managers only.
 * Printed managers may toggle printed products only.
 */
export function canManageSupplierInquiryPreference(
  payload: AdminPermissionsPayload | undefined,
  product: { product_type?: string | null } | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "supply.manager")) return true;
  if (hasPermission(payload, "supply.printed-manager")) {
    return product?.product_type === "printed";
  }
  return false;
}

/** Bundle create permission (`bundles.manage` or `bundles.manage.own`). */
export function canCreateBundle(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "bundles.manage") ||
    hasPermission(payload, "bundles.manage.own")
  );
}

/** Bundle record management: manage all, or manage own (`created_by`). */
export function canManageBundleRecord(
  payload: AdminPermissionsPayload | undefined,
  bundle: { created_by?: number | null } | null | undefined,
  currentAdminId: number | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "bundles.manage")) return true;
  if (hasPermission(payload, "bundles.manage.own")) {
    return bundle?.created_by != null && bundle.created_by === currentAdminId;
  }
  return false;
}

/** Warehouse viewing: view all, manage all, or manage own. */
export function canViewWarehouses(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  return (
    hasPermission(payload, "warehouses.view") ||
    hasPermission(payload, "warehouses.manage") ||
    hasPermission(payload, "warehouses.manage.own")
  );
}

/** Warehouse create permission (`warehouses.manage` or `warehouses.manage.own`). */
export function canCreateWarehouse(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  return (
    hasPermission(payload, "warehouses.manage") ||
    hasPermission(payload, "warehouses.manage.own")
  );
}

/** Warehouse management: manage all, or manage own when assigned. */
export function canManageWarehouse(
  payload: AdminPermissionsPayload | undefined,
  isAssigned: boolean
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "warehouses.manage")) return true;
  return hasPermission(payload, "warehouses.manage.own") && isAssigned;
}

/** Manual stock adjustment is separate from warehouse management. */
export function canAdjustWarehouseStock(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "warehouses.stock.adjust");
}

/** Any marketing prospecting role (prospector / head / manager). */
export function isProspectingRole(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "marketing.leads.prospector") ||
    hasPermission(payload, "marketing.leads.prospector-head") ||
    hasPermission(payload, "marketing.leads.prospector-manager")
  );
}

/** Marketing leads list/detail access. */
export function canAccessMarketingLeads(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "marketing.leads.view") ||
    hasPermission(payload, "marketing.leads.pools.view") ||
    isProspectingRole(payload)
  );
}

/** Marketing cartable (`GET /admin/leads/my`) access. */
export function canAccessMarketingCartable(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  // roles-permissions.md §7: cartable closed for these roles.
  if (
    hasAnyRole(payload, ["marketing-team-lead", "sales-manager"])
  ) {
    return false;
  }
  return (
    hasPermission(payload, "marketing.leads.view") ||
    isProspectingRole(payload)
  );
}

/** Lead pools list access. */
export function canAccessLeadPools(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "marketing.leads.pools.view") ||
    hasPermission(payload, "marketing.leads.view")
  );
}

/** Negotiator role (`sales.leads.negotiate`). */
export function isNegotiator(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "sales.leads.negotiate");
}

/** Supernegotiator role (`sales.leads.super-negotiator`). */
export function isSuperNegotiator(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "sales.leads.super-negotiator");
}

/** Pre-invoice listing/detail access. */
export function canViewPreInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.pre-invoices.view",
    "sales.pre-invoices.manage",
  ]);
}

/** Pre-invoice management (all or own records; backend enforces ownership). */
export function canManagePreInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sales.pre-invoices.manage");
}

/** Pre-invoice record management: manage all, or manage own (`created_by`). */
export function canManagePreInvoiceRecord(
  payload: AdminPermissionsPayload | undefined,
  createdBy: number | null | undefined,
  currentAdminId: number | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "sales.pre-invoices.manage")) return true;
  if (hasPermission(payload, "sales.pre-invoices.manage.own")) {
    if (createdBy == null) return true;
    return createdBy === currentAdminId;
  }
  return false;
}

/** Invoice listing/detail access. */
export function canViewInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["sales.invoices.view", "sales.invoices.manage"]);
}

/** Invoice management (all or own records; backend enforces ownership). */
export function canManageInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sales.invoices.manage");
}

/** Invoice record management: manage all, or manage own (`created_by`). */
export function canManageInvoiceRecord(
  payload: AdminPermissionsPayload | undefined,
  createdBy: number | null | undefined,
  currentAdminId: number | null | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "sales.invoices.manage")) return true;
  if (hasPermission(payload, "sales.invoices.manage.own")) {
    if (createdBy == null) return true;
    return createdBy === currentAdminId;
  }
  return false;
}

/** Shop browsing access. */
export function canViewShop(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["sales.shop.view", "sales.shop.manage"]);
}

/** Shop checkout access (add to cart / submit order). */
export function canManageShop(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    can(payload, "sales.shop.manage") ||
    can(payload, "sales.pre-invoices.manage")
  );
}

/** Sale pricing pages access. */
export function canViewSalePricing(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["sale-pricing.view", "sale-pricing.manage"]);
}

/** Sale pricing write access (saving sale prices). */
export function canManageSalePricing(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sale-pricing.manage");
}

/** Sale-side price inquiry pages access. */
export function canViewSalesPriceInquiries(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.price-inquiries.view",
    "sales.price-inquiries.manage",
  ]);
}

/** Sale-side price inquiry request access. */
export function canManageSalesPriceInquiries(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sales.price-inquiries.manage");
}

/** Sales coupons access. */
export function canViewSalesCoupons(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["sales.coupons.view", "sales.coupons.manage"]);
}

/** Sales coupons write access. */
export function canManageSalesCoupons(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sales.coupons.manage");
}

/** Sales credits access. */
export function canViewSalesCredits(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["sales.credits.view", "sales.credits.manage"]);
}

/** Sales credits write access. */
export function canManageSalesCredits(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "sales.credits.manage");
}

/** Sales meetings list/stats access. */
export function canViewSalesMeetings(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.leads.negotiate",
    "sales.leads.super-negotiator",
  ]);
}

/** Sales meetings management (no-show, status actions). */
export function canManageSalesMeetings(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.leads.negotiate",
    "sales.leads.super-negotiator",
  ]);
}

/** Sales meetings cartable (`GET /admin/sales-meetings/my`) access. */
export function canAccessSalesMeetingsMy(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  // roles-permissions.md §7: cartable closed for sales-manager.
  if (hasAnyRole(payload, ["sales-manager"])) return false;
  return canAny(payload, [
    "sales.leads.negotiate",
    "sales.leads.super-negotiator",
  ]);
}

/** Sales meetings list/stats access including supernegotiator. */
export function canAccessSalesMeetingsList(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.leads.negotiate",
    "sales.leads.super-negotiator",
  ]);
}

/** Sales lead detail access for negotiators and supernegotiators. */
export function canAccessSalesLeads(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "sales.leads.negotiate",
    "sales.leads.super-negotiator",
  ]);
}

/** Lead create access (`marketing.leads.manage` or any prospecting role). */
export function canCreateLead(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return (
    hasPermission(payload, "marketing.leads.manage") ||
    isProspectingRole(payload)
  );
}

/**
 * Lead import access: head/manager, or non-prospector `marketing.leads.manage`.
 * A regular prospector cannot upload even with `marketing.leads.manage`.
 */
export function canImportLeads(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (
    hasPermission(payload, "marketing.leads.prospector-head") ||
    hasPermission(payload, "marketing.leads.prospector-manager")
  ) {
    return true;
  }
  return (
    hasPermission(payload, "marketing.leads.manage") &&
    !hasPermission(payload, "marketing.leads.prospector")
  );
}

/** Marketing settings (input sources, lead categories) write access. */
export function canManageMarketingSettings(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "marketing.settings.manage");
}

/** Showroom weekly hours / rules write access. */
export function canManageShowroom(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "marketing.showroom.manage");
}

/** Showroom slots write access. */
export function canManageShowroomSlots(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "marketing.showroom-slots.manage");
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
 * Supply orders are supply-role only (legacy `production.supply-orders.*` is
 * removed). Managers and officers can read; printed roles are scoped by the
 * backend.
 */
export function canViewSupplyOrders(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  return access.isSuperAdmin || access.hasAny;
}

/**
 * Supply-side actions on supply orders: supply managers are read-only,
 * assigned officers can act. Legacy admins without a supply role have no
 * access to supply orders.
 */
export function canActSupplyOrders(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  if (access.isSuperAdmin) return true;
  return access.isOfficer;
}

/** Warehouse receipt approval access (manage all, or manage.own/view). */
export function canManageAnyWarehouse(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  return (
    hasPermission(payload, "warehouses.manage") ||
    hasPermission(payload, "warehouses.manage.own") ||
    hasPermission(payload, "warehouses.view")
  );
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

/**
 * Supply-role-only manager actions (inquiries, supply orders). Unlike
 * `canManageSupply`, legacy admins without a supply role are not allowed.
 */
export function canManageSupplyRole(
  payload: AdminPermissionsPayload | undefined
): boolean {
  const access = getSupplyAccess(payload);
  return access.isSuperAdmin || access.isManager;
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

/** Supplier approval queue access (`approvals.view` or a supply manager). */
export function canViewApprovalRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "approvals.view")) return true;
  const access = getSupplyAccess(payload);
  return access.isManager;
}

/** Supplier approve/reject access (`approvals.view` or a supply manager; printed manager only printed). */
export function canDecideSupplierApproval(
  payload: AdminPermissionsPayload | undefined,
  supplier?: { is_printed_only?: boolean | null } | null
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (hasPermission(payload, "approvals.view")) return true;
  const access = getSupplyAccess(payload);
  if (!access.isManager) return false;
  if (access.isPrintedOnly) return Boolean(supplier?.is_printed_only);
  return true;
}

/** CRM customers list/detail access. */
export function canViewCustomers(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["crm.customers.view", "crm.customers.manage"]);
}

/** CRM customers write access (create, update, delete, activate/deactivate, notes). */
export function canManageCustomers(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "crm.customers.manage");
}

/** CRM add-lead access (full customer management or assigned-unit lead request). */
export function canRequestCustomerLead(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "crm.customers.manage",
    "crm.customers.request-lead",
  ]);
}

/** CRM customer update access (`crm.customers.manage` or `crm.leads.manage`). */
export function canUpdateCustomer(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["crm.customers.manage", "crm.leads.manage"]);
}

/** Happy-call list access (`crm.happy-calls.view` or manage). */
export function canViewHappyCalls(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, ["crm.happy-calls.view", "crm.happy-calls.manage"]);
}

/** Happy-call manager assignment access (`crm.happy-calls.manage`). */
export function canManageHappyCalls(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "crm.happy-calls.manage");
}

/** Happy-call evaluation submit access (`crm.happy-calls.evaluate`). */
export function canEvaluateHappyCalls(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "crm.happy-calls.evaluate");
}

/** CRM lead cartable access. */
export function canAccessCrmLeadCartable(
  payload: AdminPermissionsPayload | undefined
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  // roles-permissions.md §7: cartable closed for crm-manager.
  if (hasAnyRole(payload, ["crm-manager"])) return false;
  return canAny(payload, [
    "crm.leads.cartable.view",
    "crm.leads.cartable.manage",
    "crm.leads.cartable.manage.own",
  ]);
}

/** CRM lead cartable write access (manage or manage.own; backend enforces own). */
export function canManageCrmLeadCartable(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "crm.leads.cartable.manage");
}

/** Marketing input-requests (evaluation queue) access. */
export function canViewInputRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "marketing.input-requests.view",
    "marketing.input-requests.manage",
  ]);
}

/** Marketing input-requests approve/reject access. */
export function canManageInputRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "marketing.input-requests.manage");
}

/** Production batches list/detail access. */
export function canViewProductionBatches(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.batches.view",
    "production.batches.manage",
  ]);
}

/** Production operations screen read access. */
export function canViewProductionOperations(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.operations.view",
    "production.operations.manage",
  ]);
}

/** Production operations actions (batch lifecycle, total stop/resume). */
export function canManageProductionOperations(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "production.operations.manage");
}

/** Production monitoring (view only). */
export function canViewProductionMonitoring(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.monitoring.view",
    "production.operations.view",
  ]);
}

/** Finalized batches report access. */
export function canViewFinalizedBatches(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.finalized-batches.view",
    "production.finalized-batches.manage",
  ]);
}

/** Finalized batches management. */
export function canManageFinalizedBatches(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "production.finalized-batches.manage");
}

/** Deliveries and order qualification access. */
export function canViewDeliveries(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.deliveries.view",
    "production.deliveries.manage",
  ]);
}

/** Deliveries and order qualification write access. */
export function canManageDeliveries(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "production.deliveries.manage");
}

/** Production slots access. */
export function canViewProductionSlots(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "production.slots.view",
    "production.slots.manage",
  ]);
}

/** Production slots write access. */
export function canManageProductionSlots(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "production.slots.manage");
}

/** Finance approval (pre-invoices) access. */
export function canViewFinancePreInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.pre-invoices.view",
    "finance.pre-invoices.manage",
  ]);
}

/** Finance approval (pre-invoices) write access. */
export function canManageFinancePreInvoices(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.pre-invoices.manage");
}

/** Finance cancellation requests access. */
export function canViewFinanceCancellationRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.cancellation-requests.view",
    "finance.cancellation-requests.manage",
  ]);
}

/** Finance cancellation requests write access. */
export function canManageFinanceCancellationRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.cancellation-requests.manage");
}

/** Finance order credits access. */
export function canViewFinanceCredits(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.credits.view",
    "finance.credits.manage",
  ]);
}

/** Finance order credits write access. */
export function canManageFinanceCredits(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.credits.manage");
}

/** Finance customer debts access. */
export function canViewFinanceCustomerDebts(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.customer-debts.view",
    "finance.customer-debts.manage",
  ]);
}

/** Finance customer debts write access. */
export function canManageFinanceCustomerDebts(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.customer-debts.manage");
}

/** Finance due payments access. */
export function canViewFinancePayments(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.payments.view",
    "finance.payments.manage",
  ]);
}

/** Finance due payments write access (pay, mark-paid/bounced/overdue, extend). */
export function canManageFinancePayments(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.payments.manage");
}

/** Finance coupon budgets access. */
export function canViewFinanceCouponBudgets(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.coupon-budgets.view",
    "finance.coupon-budgets.manage",
  ]);
}

/** Finance coupon budgets write access. */
export function canManageFinanceCouponBudgets(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.coupon-budgets.manage");
}

/** Supplier payment requests access. */
export function canViewSupplyPaymentRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.supply-order-payment-requests.view",
    "finance.supply-order-payment-requests.manage",
  ]);
}

/** Supplier payment requests write access. */
export function canManageSupplyPaymentRequests(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.supply-order-payment-requests.manage");
}

/** Supplier payment orders access. */
export function canViewSupplyPaymentOrders(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.supply-order-payment-orders.view",
    "finance.supply-order-payment-orders.manage",
    "finance.supply-order-payment-orders.pay",
  ]);
}

/** Supplier payment orders write access. */
export function canManageSupplyPaymentOrders(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return can(payload, "finance.supply-order-payment-orders.manage");
}

/** Supplier payments group access. */
export function canViewSupplyPaymentGroup(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return canAny(payload, [
    "finance.supply-orders.view",
    "finance.supply-orders.manage",
  ]);
}

/** Media delete access (`media.delete`; super-admin by default). */
export function canDeleteMedia(
  payload: AdminPermissionsPayload | undefined
): boolean {
  return hasPermission(payload, "media.delete");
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
    canDecideSupplierApproval: canDecideSupplierApproval(data),
  };
}
