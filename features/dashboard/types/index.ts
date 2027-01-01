// features/dashboard/types/index.ts

export type WidgetType = "metric" | "chart" | "table" | "list";

export type WidgetSpan = "sm" | "md" | "lg" | "xl";

export type TrendBucket = "day" | "week" | "month";

export type TrendSource = "leads" | "production_batches" | "pre_invoices";

export interface DashboardWidgetCatalogItem {
  key: string;
  label: string;
  type: WidgetType;
  required_permissions: string[];
  /** Role slugs that never satisfy this widget (super-admin bypasses). */
  excluded_roles?: string[];
  default_span: WidgetSpan;
  allowed_spans: WidgetSpan[];
  data_endpoint: string;
  notes?: string | null;
}

export interface DashboardWidgetCatalog {
  widgets: DashboardWidgetCatalogItem[];
  spans: Record<WidgetSpan, number>;
}

export interface DashboardLayoutItem {
  key: string;
  size: WidgetSpan;
}

export interface DashboardLayoutSaveItem {
  key: string;
  size?: WidgetSpan;
}

export interface ViewerDashboardLayout {
  configured: boolean;
  widgets: DashboardLayoutItem[];
}

export interface RoleDashboardLayout {
  role_id: number;
  role_name: string;
  configured: boolean;
  widgets: DashboardLayoutItem[];
}

export interface TrendParams {
  from?: string;
  to?: string;
  bucket?: TrendBucket;
}

export interface PreInvoiceTrendParams extends TrendParams {
  type: "pre_invoice" | "invoice";
}

export interface TrendPoint {
  bucket: string;
  total: number;
}

export interface TrendResponse {
  from: string;
  to: string;
  bucket: TrendBucket;
  series: TrendPoint[];
  total: number;
  type?: "pre_invoice" | "invoice";
}

export const WIDGET_SPAN_CLASSES: Record<WidgetSpan, string> = {
  sm: "col-span-12 sm:col-span-6 lg:col-span-3",
  md: "col-span-12 sm:col-span-6 lg:col-span-4",
  lg: "col-span-12 lg:col-span-6",
  xl: "col-span-12",
};

export const WIDGET_SPAN_LABELS: Record<WidgetSpan, string> = {
  sm: "کوچک",
  md: "متوسط",
  lg: "بزرگ",
  xl: "تمام عرض",
};