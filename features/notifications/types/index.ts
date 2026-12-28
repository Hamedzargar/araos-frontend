// features/notifications/types/index.ts
import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

export type NotificationSeverity = "info" | "warning" | "critical";

/** Role groups used by `role_routes` in docs/notifications-catalog.csv. */
export type NotificationRole =
  | "sales"
  | "supply"
  | "sale"
  | "finance"
  | "warehouse"
  | "delivery"
  | "operations"
  | "design";

export type NotificationRoleAccess = Partial<Record<NotificationRole, boolean>> & {
  /** Deep-link production batch notifications to the line screen. */
  productionOperations?: boolean;
};

/** Shared severity presentation, used by both the bell dropdown and the list. */
export const SEVERITY_ICONS: Record<NotificationSeverity, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  critical: AlertOctagon,
};

export const SEVERITY_LABELS: Record<NotificationSeverity, string> = {
  info: "اطلاع",
  warning: "هشدار",
  critical: "بحرانی",
};

export function severityIcon(severity?: NotificationSeverity): LucideIcon {
  return SEVERITY_ICONS[severity ?? "info"];
}

export interface NotificationData {
  title?: string;
  body?: string;
  action_url?: string;
  severity?: NotificationSeverity;
  context?: Record<string, unknown>;
}

export interface NotificationItem {
  id: string;
  type?: string;
  data: NotificationData;
  seen_at?: string | null;
  read_at?: string | null;
  created_at?: string | null;
}

export interface NotificationsMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
}

export interface NotificationsResponse {
  data: NotificationItem[];
  meta?: NotificationsMeta;
  unread_count?: number;
}

export interface UnreadCountResponse {
  data: { count: number };
}

export interface ReadAllResponse {
  data: { updated: number };
}

export interface NotificationQueryParams {
  unread?: 0 | 1;
  seen?: 0 | 1;
  per_page?: number;
  page?: number;
}

export interface NotificationSetting {
  key: string;
  label: string;
  type: string;
  enabled: boolean;
  roles: string[] | null;
  default_enabled: boolean;
  default_roles: string[] | null;
}

export interface NotificationRoleOption {
  name: string;
  label: string;
}

export interface NotificationSettingsResponse {
  data: {
    notifications: NotificationSetting[];
    roles: NotificationRoleOption[];
  };
}

export interface UpdateNotificationSettingPayload {
  enabled?: boolean;
  roles?: string[] | null;
}

export function notificationMessage(notification: NotificationItem): string {
  const d = notification.data ?? {};
  return d.title || d.body || "اعلان جدید";
}

/** Formats an absolute Jalali datetime (`Y/m/d H:i`) for display. */
export function formatNotificationDate(
  value?: string | null,
  withYear = true
): string {
  if (!value) return "";
  const date = new DateObject({
    date: value,
    calendar: persian,
    locale: persian_fa,
  });
  if (!date.isValid) return value;
  return date.format(withYear ? "D MMMM YYYY، HH:mm" : "D MMMM، HH:mm");
}

interface NotificationRoleRoute {
  role: NotificationRole;
  route: string;
  /** Used when a placeholder in `route` is missing from context. */
  fallback?: string;
}

const LEAD_SALES_ROUTES: NotificationRoleRoute[] = [
  { role: "sales", route: "/sales/leads/{lead_id}" },
];

const PRICE_INQUIRY_ROUTES: NotificationRoleRoute[] = [
  { role: "supply", route: "/price-inquiries/{price_inquiry_id}" },
  { role: "sale", route: "/sales/products/{product_id}" },
];

const PRE_INVOICE_FINANCE_ROUTES: NotificationRoleRoute[] = [
  { role: "finance", route: "/finance/pre-invoices/{invoice_id}" },
];

const CREDIT_ROUTES: NotificationRoleRoute[] = [
  { role: "finance", route: "/finance/credits/{credit_id}" },
  { role: "sale", route: "/pre-invoices/{invoice_id}" },
];

const COUPON_BUDGET_ROUTES: NotificationRoleRoute[] = [
  { role: "sales", route: "/sales/coupons" },
];

const SUPPLY_PAYMENT_REQUESTS_ROUTE: NotificationRoleRoute[] = [
  { role: "finance", route: "/finance/supply-order-payment-requests" },
];

const SUPPLY_PAYMENT_REQUEST_ROUTES: NotificationRoleRoute[] = [
  {
    role: "finance",
    route: "/finance/supply-order-payment-requests/{request_id}",
  },
];

const SUPPLY_PAYMENT_ORDER_ROUTES: NotificationRoleRoute[] = [
  {
    role: "finance",
    route: "/finance/supply-order-payment-orders/{payment_order_id}",
  },
];

const SUPPLY_PAYMENT_ORDERS_LIST_ROUTE: NotificationRoleRoute[] = [
  { role: "finance", route: "/finance/supply-order-payment-orders" },
];

const SUPPLY_ORDER_SALES_ROUTES: NotificationRoleRoute[] = [
  { role: "sales", route: "/pre-invoices/{invoice_id}" },
];

const SUPPLY_ORDER_DELAYED_ROUTES: NotificationRoleRoute[] = [
  { role: "sales", route: "/pre-invoices/{invoice_id}" },
  { role: "operations", route: "/operation-decisions" },
];

const SUPPLY_ORDER_DESIGN_ROUTES: NotificationRoleRoute[] = [
  {
    role: "design",
    route: "/design-projects/{design_project_id}",
    fallback: "/design-projects",
  },
];

const SUPPLY_ORDER_OPERATIONS_ROUTES: NotificationRoleRoute[] = [
  { role: "operations", route: "/operation-decisions" },
];

const WAREHOUSE_OPERATIONS_ROUTES: NotificationRoleRoute[] = [
  { role: "warehouse", route: "/warehouses/operations" },
];

const WAREHOUSE_INCOMING_ROUTES: NotificationRoleRoute[] = [
  { role: "warehouse", route: "/warehouses/incoming" },
];

const WAREHOUSE_APPROVAL_ROUTES: NotificationRoleRoute[] = [
  {
    role: "warehouse",
    route: "/supply-orders/{supply_order_id}/warehouse-approval",
  },
];

const DELIVERY_ROUTES: NotificationRoleRoute[] = [
  { role: "delivery", route: "/deliveries/{invoice_id}" },
];

const PRODUCTION_BATCH_KEYS = new Set([
  "production_batch_line_assigned",
  "production_batch_started",
  "production_batch_completed",
  "production_batch_sent_to_delivery",
  "production_batch_split",
  "production_scrap_reported",
  "production_scrap_resolved",
  "production_qc_failed",
  "production_batch_delayed",
]);

/**
 * Role-split routes from docs/notifications-catalog.csv (`role_routes`).
 * Order matters: the first role the current admin has wins; if no role
 * matches (or a required context id is missing), the backend default
 * `action_url` is used.
 */
const NOTIFICATION_ROLE_ROUTES: Record<string, NotificationRoleRoute[]> = {
  // Leads
  lead_stage_advanced: LEAD_SALES_ROUTES,
  lead_handed_off_to_sales: LEAD_SALES_ROUTES,
  lead_claimed_by_negotiator: LEAD_SALES_ROUTES,
  lead_finalized: LEAD_SALES_ROUTES,
  lead_invoiced: LEAD_SALES_ROUTES,
  second_lead_created: LEAD_SALES_ROUTES,
  showroom_slot_changed: LEAD_SALES_ROUTES,

  // Price inquiries
  price_inquiry_created: PRICE_INQUIRY_ROUTES,
  price_inquiry_supplier_changed: PRICE_INQUIRY_ROUTES,
  price_inquiry_quote_saved: PRICE_INQUIRY_ROUTES,
  price_inquiry_answered: PRICE_INQUIRY_ROUTES,

  // Pre-invoices
  signed_sla_uploaded: PRE_INVOICE_FINANCE_ROUTES,
  payment_added: PRE_INVOICE_FINANCE_ROUTES,
  payment_overdue: PRE_INVOICE_FINANCE_ROUTES,
  payment_bounced: PRE_INVOICE_FINANCE_ROUTES,
  invoice_finance_approved: PRE_INVOICE_FINANCE_ROUTES,
  pre_invoice_converted: PRE_INVOICE_FINANCE_ROUTES,
  invoice_status_changed: PRE_INVOICE_FINANCE_ROUTES,
  invoice_cancelled: PRE_INVOICE_FINANCE_ROUTES,
  cancellation_requested: PRE_INVOICE_FINANCE_ROUTES,

  // Coupons
  coupon_budget_closed: COUPON_BUDGET_ROUTES,

  // Wallet refund
  wallet_refunded: PRE_INVOICE_FINANCE_ROUTES,

  // Credits
  credit_requested: CREDIT_ROUTES,
  credit_customer_confirmed: CREDIT_ROUTES,
  credit_document_uploaded: CREDIT_ROUTES,
  credit_approved: CREDIT_ROUTES,
  credit_rejected: CREDIT_ROUTES,
  credit_consumed: CREDIT_ROUTES,
  credit_cancelled: CREDIT_ROUTES,

  // Supply orders
  supply_order_finance_requirement_set: SUPPLY_PAYMENT_REQUESTS_ROUTE,
  supply_order_payment_request_created: SUPPLY_PAYMENT_REQUEST_ROUTES,
  supply_order_payment_request_receipt_uploaded: SUPPLY_PAYMENT_REQUEST_ROUTES,
  supply_order_payment_order_created: SUPPLY_PAYMENT_ORDER_ROUTES,
  supply_order_payment_order_reviewed: SUPPLY_PAYMENT_ORDER_ROUTES,
  supply_order_payment_order_paid: SUPPLY_PAYMENT_ORDER_ROUTES,
  supply_order_payment_recorded: SUPPLY_PAYMENT_ORDERS_LIST_ROUTE,
  supply_order_final_settlement_completed: SUPPLY_PAYMENT_ORDERS_LIST_ROUTE,
  supply_order_cancelled: SUPPLY_PAYMENT_ORDERS_LIST_ROUTE,
  overpayment_shortfall_credit: SUPPLY_PAYMENT_ORDERS_LIST_ROUTE,
  supply_order_delayed: SUPPLY_ORDER_DELAYED_ROUTES,
  supply_order_warehouse_approved: SUPPLY_ORDER_SALES_ROUTES,
  supply_order_design_reviewed: SUPPLY_ORDER_DESIGN_ROUTES,
  warehouse_approval_recorded: SUPPLY_ORDER_OPERATIONS_ROUTES,
  supply_order_awaiting_warehouse_approval: WAREHOUSE_APPROVAL_ROUTES,
  incoming_supply_order_awaiting_approval: WAREHOUSE_INCOMING_ROUTES,

  // Warehouse stock reservations
  stock_reservation_changed: WAREHOUSE_OPERATIONS_ROUTES,

  // Production batches
  production_batch_completed: DELIVERY_ROUTES,
  production_batch_sent_to_delivery: DELIVERY_ROUTES,
};

function fillRouteTemplate(
  template: string,
  context: Record<string, unknown>
): string | null {
  let missing = false;
  const route = template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = context[key];
    if (value === undefined || value === null || value === "") {
      missing = true;
      return "";
    }
    return encodeURIComponent(String(value));
  });
  return missing ? null : route;
}

function resolveRoleRoute(
  notification: NotificationItem,
  roleAccess?: NotificationRoleAccess
): string | null {
  if (!roleAccess) return null;
  const context = notification.data?.context;
  const key = typeof context?.key === "string" ? context.key : undefined;
  if (!key) return null;
  const routes = NOTIFICATION_ROLE_ROUTES[key];
  if (!routes) return null;

  for (const { role, route, fallback } of routes) {
    if (!roleAccess[role]) continue;
    const built =
      fillRouteTemplate(route, context ?? {}) ??
      (fallback ? fillRouteTemplate(fallback, context ?? {}) : null);
    if (built) return built;
  }
  return null;
}

/**
 * Production batch notifications default to the batches list. Deep-linking to
 * the batch line screen requires `production.operations.manage`.
 */
function resolveProductionBatchRoute(
  notification: NotificationItem,
  roleAccess?: NotificationRoleAccess
): string | null {
  const context = notification.data?.context;
  const key = typeof context?.key === "string" ? context.key : undefined;
  if (!key || !PRODUCTION_BATCH_KEYS.has(key)) return null;

  const batchId = context?.batch_id;
  if (
    roleAccess?.productionOperations &&
    batchId !== undefined &&
    batchId !== null &&
    batchId !== ""
  ) {
    return `/production-batches/${encodeURIComponent(String(batchId))}`;
  }
  return "/production-batches";
}

/** Maps backend notification action URLs to dashboard routes. */
export function notificationActionUrl(
  notification: NotificationItem,
  roleAccess?: NotificationRoleAccess
): string | null {
  const url =
    resolveRoleRoute(notification, roleAccess) ??
    resolveProductionBatchRoute(notification, roleAccess) ??
    notification.data?.action_url;
  if (!url) return null;
  if (url.startsWith("/sales/leads/")) {
    return `/dashboard/sales/leads/${url.slice("/sales/leads/".length)}`;
  }
  if (url.startsWith("/sales/products/")) {
    return `/dashboard/sale-pricing/price-inquiries/${url.slice("/sales/products/".length)}`;
  }
  if (url.startsWith("/leads/")) {
    return `/dashboard/marketing/leads/${url.slice("/leads/".length)}`;
  }
  if (url === "/sales-meetings") {
    return "/dashboard/sales/meetings";
  }
  if (url.startsWith("/supply-orders/")) {
    return `/dashboard/supply-orders/${url.slice("/supply-orders/".length)}`;
  }
  if (url === "/products") {
    return "/dashboard/products";
  }
  if (url.startsWith("/products/")) {
    return `/dashboard/products/${url.slice("/products/".length)}`;
  }
  if (url.startsWith("/bundles/")) {
    return `/dashboard/bundles/${url.slice("/bundles/".length)}`;
  }
  if (url === "/suppliers") {
    return "/dashboard/suppliers";
  }
  if (url.startsWith("/suppliers/")) {
    return `/dashboard/suppliers/${url.slice("/suppliers/".length)}`;
  }
  if (url.startsWith("/inquiries/")) {
    return `/dashboard/inquiries/${url.slice("/inquiries/".length)}`;
  }
  if (url.startsWith("/price-inquiries/")) {
    return `/dashboard/price-inquiries/${url.slice("/price-inquiries/".length)}`;
  }
  if (url === "/pre-invoices") {
    return "/dashboard/pre-invoices";
  }
  if (url.startsWith("/pre-invoices/")) {
    return `/dashboard/pre-invoices/${url.slice("/pre-invoices/".length)}`;
  }
  if (url === "/finance/pre-invoices") {
    return "/dashboard/finance/pre-invoices";
  }
  if (url.startsWith("/finance/pre-invoices/")) {
    return `/dashboard/finance/pre-invoices/${url.slice("/finance/pre-invoices/".length)}`;
  }
  if (url === "/finance/coupon-budgets") {
    return "/dashboard/finance/coupon-budgets";
  }
  if (url.startsWith("/finance/coupon-budgets/")) {
    return `/dashboard/finance/coupon-budgets/${url.slice("/finance/coupon-budgets/".length)}`;
  }
  if (url.startsWith("/finance/credits/")) {
    return `/dashboard/finance/credits/${url.slice("/finance/credits/".length)}`;
  }
  if (url === "/finance/supply-order-payment-requests") {
    return "/dashboard/finance/supply-order-payment-requests";
  }
  if (url.startsWith("/finance/supply-order-payment-requests/")) {
    return `/dashboard/finance/supply-order-payment-requests/${url.slice("/finance/supply-order-payment-requests/".length)}`;
  }
  if (url === "/finance/supply-order-payment-orders") {
    return "/dashboard/finance/supply-order-payment-orders";
  }
  if (url.startsWith("/finance/supply-order-payment-orders/")) {
    return `/dashboard/finance/supply-order-payment-orders/${url.slice("/finance/supply-order-payment-orders/".length)}`;
  }
  if (url.startsWith("/credits/")) {
    return `/dashboard/finance/credits/${url.slice("/credits/".length)}`;
  }
  if (url === "/sales/coupons" || url === "/coupons") {
    return "/dashboard/sales/coupons";
  }
  if (url.startsWith("/coupons/")) {
    return "/dashboard/sales/coupons";
  }
  if (url.startsWith("/customers/")) {
    return `/dashboard/crm/customers/${url.slice("/customers/".length)}`;
  }
  if (url === "/design-projects") {
    return "/dashboard/design";
  }
  if (url.startsWith("/design-projects/")) {
    return `/dashboard/design/${url.slice("/design-projects/".length)}`;
  }
  if (url === "/products/data-entry" || url.startsWith("/data-entry-requests/")) {
    return "/dashboard/products/data-entry";
  }
  if (url === "/settings" || url.startsWith("/settings/")) {
    return "/dashboard/settings";
  }
  if (url.startsWith("/supplier-accounting/")) {
    return `/dashboard/supplier-accounting/${url.slice("/supplier-accounting/".length)}`;
  }
  if (url === "/production-batches") {
    return "/dashboard/production/batches";
  }
  if (url.startsWith("/production-batches/")) {
    return `/dashboard/production/batches/${url.slice("/production-batches/".length)}/line`;
  }
  if (url === "/operation-decisions") {
    return "/dashboard/operations/decisions";
  }
  if (url === "/crm/leads") {
    return "/dashboard/crm/leads";
  }
  if (url === "/crm/happy-calls/manager") {
    return "/dashboard/crm/happy-calls/manager";
  }
  if (url.startsWith("/deliveries/")) {
    return `/dashboard/deliveries/${url.slice("/deliveries/".length)}`;
  }
  if (url === "/warehouses/operations") {
    return "/dashboard/warehouses/operations";
  }
  if (url === "/warehouses/incoming") {
    return "/dashboard/warehouses/incoming";
  }
  if (url.startsWith("/warehouses/")) {
    return `/dashboard/warehouses/${url.slice("/warehouses/".length)}/edit`;
  }
  if (url.startsWith("/admins/")) {
    return "/dashboard/admins";
  }
  if (url.startsWith("/input-requests/")) {
    return `/dashboard/marketing/input-requests/${url.slice("/input-requests/".length)}`;
  }
  if (url === "/production/monitoring") {
    return "/dashboard/production/monitoring";
  }
  if (url === "/notifications" || url === "/account/login-history") {
    return "/dashboard/notifications";
  }
  if (url === "/account") {
    return "/dashboard";
  }
  return url;
}
