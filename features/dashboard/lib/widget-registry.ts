// features/dashboard/lib/widget-registry.ts
import {
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Database,
  Factory,
  FileSearch,
  LayoutDashboard,
  LineChart,
  ListChecks,
  PackageCheck,
  PenTool,
  ReceiptText,
  Table2,
  Tags,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type {
  DashboardWidgetCatalogItem,
  TrendSource,
  WidgetType,
} from "../types";
import type { AdminPermissionsPayload } from "@/features/admin-auth/services/admin-auth.service";
import { canAny } from "@/features/admin-auth/hooks/use-permissions";
import type { Role } from "@/features/users/types/user.types";

export type WidgetDomain =
  | "leads"
  | "crm"
  | "suppliers"
  | "sales"
  | "production"
  | "finance"
  | "operations"
  | "data"
  | "design";

export const WIDGET_DOMAIN_LABELS: Record<WidgetDomain, string> = {
  leads: "مارکتینگ و لیدها",
  crm: "CRM و هپی‌کال",
  suppliers: "تامین و استعلام",
  sales: "فروش و مالی",
  production: "تولید و تحویل",
  finance: "مالی",
  operations: "عملیات",
  data: "ورود اطلاعات",
  design: "طراحی",
};

export const WIDGET_DOMAIN_ORDER: WidgetDomain[] = [
  "leads",
  "crm",
  "suppliers",
  "sales",
  "production",
  "finance",
  "operations",
  "data",
  "design",
];

export interface WidgetMeta {
  icon: LucideIcon;
  domain: WidgetDomain;
  /** Existing list/table page for «بیشتر». Chart widgets get a detail page. */
  href?: string;
}

export const WIDGET_META: Record<string, WidgetMeta> = {
  "leads.stats": {
    icon: Users,
    domain: "leads",
    href: "/dashboard/marketing/leads",
  },
  "leads.by_stage": { icon: BarChart3, domain: "leads" },
  "leads.trend": { icon: TrendingUp, domain: "leads" },
  "leads.table": { icon: Table2, domain: "leads", href: "/dashboard/marketing/leads" },
  "input_requests.table": {
    icon: ClipboardCheck,
    domain: "leads",
    href: "/dashboard/marketing/input-requests",
  },
  "crm.cartable.stats": {
    icon: Users,
    domain: "crm",
    href: "/dashboard/crm/leads",
  },
  "crm.cartable.table": {
    icon: ClipboardList,
    domain: "crm",
    href: "/dashboard/crm/leads",
  },
  "suppliers.stats": {
    icon: Building2,
    domain: "suppliers",
    href: "/dashboard/suppliers",
  },
  "suppliers.table": {
    icon: Building2,
    domain: "suppliers",
    href: "/dashboard/suppliers",
  },
  "inquiries.stats": {
    icon: FileSearch,
    domain: "suppliers",
    href: "/dashboard/inquiries",
  },
  "pre_invoices.table": {
    icon: ReceiptText,
    domain: "sales",
    href: "/dashboard/pre-invoices",
  },
  "pre_invoices.trend": { icon: LineChart, domain: "sales" },
  "invoices.table": {
    icon: ReceiptText,
    domain: "sales",
    href: "/dashboard/invoices",
  },
  "invoices.trend": { icon: LineChart, domain: "sales" },
  "sales_meetings.stats": {
    icon: CalendarDays,
    domain: "sales",
    href: "/dashboard/sales/meetings",
  },
  "production_batches.stats": {
    icon: Factory,
    domain: "production",
    href: "/dashboard/production/batches",
  },
  "production_batches.trend": { icon: LineChart, domain: "production" },
  "deliveries.qualification_stats": {
    icon: Truck,
    domain: "production",
    href: "/dashboard/deliveries/qualifications",
  },
  "happy_calls.manager.table": {
    icon: ClipboardCheck,
    domain: "crm",
    href: "/dashboard/crm/happy-calls/manager",
  },
  "operation_decisions.stats": {
    icon: ListChecks,
    domain: "operations",
    href: "/dashboard/operations/decisions",
  },
  "sale_pricing.stats": {
    icon: Tags,
    domain: "sales",
    href: "/dashboard/sale-pricing",
  },
  "finance.approval_queue.table": {
    icon: Wallet,
    domain: "finance",
    href: "/dashboard/finance/pre-invoices",
  },
  "data_entry_requests.table": {
    icon: Database,
    domain: "data",
    href: "/dashboard/products/data-entry",
  },
  "design_projects.table": {
    icon: PenTool,
    domain: "design",
    href: "/dashboard/design",
  },
  "finance.payments.stats": {
    icon: Wallet,
    domain: "finance",
    href: "/dashboard/finance/payments",
  },
  "finance.payments.table": {
    icon: ReceiptText,
    domain: "finance",
    href: "/dashboard/finance/payments",
  },
  "finance.credits.stats": {
    icon: Wallet,
    domain: "finance",
    href: "/dashboard/finance/credits",
  },
  "supply_orders.stats": {
    icon: ClipboardList,
    domain: "production",
    href: "/dashboard/supply-orders",
  },
  "supply_orders.table": {
    icon: PackageCheck,
    domain: "production",
    href: "/dashboard/supply-orders",
  },
  "operation_decisions.table": {
    icon: ListChecks,
    domain: "operations",
    href: "/dashboard/operations/decisions",
  },
  "leads.pool_stats": {
    icon: Users,
    domain: "leads",
    href: "/dashboard/marketing/pool",
  },
  "finance.coupon_budgets.stats": {
    icon: Tags,
    domain: "finance",
    href: "/dashboard/finance/coupon-budgets",
  },
  "production.finalized_batches.table": {
    icon: Factory,
    domain: "production",
    href: "/dashboard/production/finalized",
  },
};

export const CHART_WIDGET_KEYS = new Set([
  "leads.by_stage",
  "leads.trend",
  "suppliers.stats",
  "inquiries.stats",
  "pre_invoices.trend",
  "invoices.trend",
  "production_batches.stats",
  "production_batches.trend",
]);

export interface TrendWidgetConfig {
  source: TrendSource;
  type?: "pre_invoice" | "invoice";
}

export const TREND_WIDGET_CONFIG: Record<string, TrendWidgetConfig> = {
  "leads.trend": { source: "leads" },
  "pre_invoices.trend": { source: "pre_invoices", type: "pre_invoice" },
  "invoices.trend": { source: "pre_invoices", type: "invoice" },
  "production_batches.trend": { source: "production_batches" },
};

export const SNAPSHOT_CHART_KEYS = new Set([
  "leads.by_stage",
  "suppliers.stats",
  "inquiries.stats",
  "production_batches.stats",
]);

export function getWidgetMeta(key: string): WidgetMeta & {
  icon: LucideIcon;
  domainLabel: string;
  typeIcon: LucideIcon;
} {
  const meta = WIDGET_META[key] ?? { icon: LayoutDashboard, domain: "leads" as WidgetDomain };
  return {
    ...meta,
    domainLabel: WIDGET_DOMAIN_LABELS[meta.domain],
    typeIcon: meta.icon,
  };
}

export function getWidgetIcon(key: string): LucideIcon {
  return WIDGET_META[key]?.icon ?? LayoutDashboard;
}

export function getWidgetTypeIcon(type: WidgetType): LucideIcon {
  switch (type) {
    case "chart":
      return BarChart3;
    case "table":
      return Table2;
    case "metric":
      return BadgeCheck;
    default:
      return PackageCheck;
  }
}

export function getWidgetDetailHref(key: string): string | undefined {
  if (CHART_WIDGET_KEYS.has(key)) return `/dashboard/insights/${key}`;
  return WIDGET_META[key]?.href;
}

/**
 * Auto-arranged grid span by widget shape - no manual width selection.
 * Every widget spans half width (two-up) so rows tile evenly with equal widths.
 */
export function getAutoSpanClass(_key: string, type?: WidgetType): string {
  if (
    type === "metric" ||
    type === "chart" ||
    type === "table" ||
    type === "list"
  ) {
    return "col-span-12 lg:col-span-6";
  }
  return "col-span-12";
}

/** True when the widget's `excluded_roles` blocks the given role (super-admin bypasses). */
export function isWidgetExcludedForRole(
  role: Pick<Role, "name">,
  widget: DashboardWidgetCatalogItem
): boolean {
  if (role.name === "super-admin") return false;
  return (widget.excluded_roles ?? []).includes(role.name);
}

/** Role permission check matching the backend (anyOf + `.own` + excluded roles; super-admin bypass). */
export function canRoleUseWidget(
  role: Pick<Role, "name" | "permissions">,
  widget: DashboardWidgetCatalogItem
): boolean {
  if (role.name === "super-admin") return true;
  if (isWidgetExcludedForRole(role, widget)) return false;
  const permissions = role.permissions ?? [];
  return widget.required_permissions.some(
    (permission) =>
      permissions.includes(permission) ||
      permissions.includes(`${permission}.own`)
  );
}

/** Viewer effective-permission check for a widget (super-admin bypass via `canAny`). */
export function canViewerUseWidget(
  payload: AdminPermissionsPayload | undefined,
  widget: DashboardWidgetCatalogItem
): boolean {
  if (!payload) return false;
  if (payload.is_super_admin) return true;
  if (
    (widget.excluded_roles ?? []).some((role) =>
      (payload.roles ?? []).includes(role)
    )
  ) {
    return false;
  }
  return canAny(payload, widget.required_permissions);
}

export function spanLabel(value: string | undefined | null): string {
  return value ?? "md";
}