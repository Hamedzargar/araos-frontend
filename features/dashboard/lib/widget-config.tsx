// features/dashboard/lib/widget-config.tsx
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { Lead, LeadStats, CrmCartableStats, DataEntryRequest } from "@/features/leads/types";
import type { Supplier, SupplierStats } from "@/features/suppliers/types/supplier.types";
import type { InquiryStats } from "@/features/inquiries/types";
import { INQUIRY_STATUS_LABELS } from "@/features/inquiries/types";
import type { InputRequest } from "@/features/input-requests/types";
import type { PreInvoiceCard } from "@/features/pre-invoices/types";
import type { SalesMeetingStats } from "@/features/sales-meetings/types";
import type { ProductionBatchStats, FinalizedBatch } from "@/features/production-batches/types";
import { PRODUCTION_BATCH_STATUSES } from "@/features/production-batches/types";
import type { QualificationStats } from "@/features/deliveries/types";
import type { HappyCall } from "@/features/happy-calls/types";
import type { OperationDecision, OperationDecisionStats } from "@/features/operation-decisions/types";
import type { SalePricingStats } from "@/features/sale-pricing/types";
import type { FinancePaymentRow } from "@/features/finance/types";
import type { FinanceDuePayment, FinancePaymentMetrics, CreditMetrics } from "@/features/credits/types";
import type { CouponBudgetSummary } from "@/features/finance-coupon-budgets/types";
import type { SupplyOrder, SupplyOrderMetrics } from "@/features/supply-orders/types";
import { supplyOrderOverallStatusTone } from "@/features/supply-orders/types";
import type { DesignProjectRow } from "@/features/design-projects/types";
import type { PaginatedResponse } from "@/features/data-table/types";

export function formatNumber(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return Number(value).toLocaleString("fa-IR");
}

export function formatMoney(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return Number(value).toLocaleString("fa-IR");
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("fa-IR");
}

/** Frontend-owned display labels by widget key (catalog label is fallback). */
export const WIDGET_LABELS: Record<string, string> = {
  "leads.stats": "آمار لیدها",
  "leads.by_stage": "لیدها بر اساس مرحله",
  "leads.trend": "روند ثبت لیدها",
  "leads.table": "آخرین لیدها",
  "input_requests.table": "صف درخواست‌های ورودی",
  "crm.cartable.stats": "آمار کارتابل CRM",
  "crm.cartable.table": "کارتابل لیدهای CRM",
  "suppliers.stats": "آمار تامین‌کنندگان",
  "suppliers.table": "تامین‌کنندگان",
  "inquiries.stats": "آمار استعلام‌ها",
  "pre_invoices.table": "پیش‌فاکتورها",
  "pre_invoices.trend": "روند پیش‌فاکتورها",
  "invoices.table": "فاکتورها",
  "invoices.trend": "روند فاکتورها",
  "sales_meetings.stats": "آمار جلسات فروش",
  "production_batches.stats": "وضعیت دسته‌های تولید",
  "production_batches.trend": "روند دسته‌های تولید",
  "deliveries.qualification_stats": "وضعیت ارزیابی تحویل",
  "happy_calls.manager.table": "هپی‌کال‌های در انتظار تخصیص",
  "operation_decisions.stats": "تصمیم‌های عملیات",
  "sale_pricing.stats": "وضعیت قیمت‌گذاری فروش",
  "finance.approval_queue.table": "صف تایید مالی",
  "data_entry_requests.table": "درخواست‌های ورود اطلاعات",
  "design_projects.table": "پروژه‌های طراحی",
  "finance.payments.stats": "آمار پرداخت‌ها",
  "finance.payments.table": "پرداخت‌های مالی",
  "finance.credits.stats": "آمار درخواست‌های اعتبار",
  "supply_orders.stats": "آمار سفارش‌های تامین",
  "supply_orders.table": "سفارش‌های تامین",
  "operation_decisions.table": "لیست تصمیم‌های عملیات",
  "leads.pool_stats": "آمار استخر لیدها",
  "finance.coupon_budgets.stats": "آمار بودجه کوپن‌ها",
  "production.finalized_batches.table": "بچ‌های نهایی‌شده تولید",
};

export function getWidgetLabel(key: string, fallback?: string): string {
  return WIDGET_LABELS[key] ?? fallback ?? key;
}

// ---- Metric widget config ----

export type MetricTone =
  | "default"
  | "green"
  | "amber"
  | "red"
  | "blue"
  | "purple"
  | "teal"
  | "gray"
  | "sky"
  | "orange";

export interface MetricItem {
  label: string;
  value: (data: Record<string, unknown>) => number | null | undefined;
  tone?: MetricTone;
}

export interface MetricGroup {
  title?: string;
  items: MetricItem[];
}

const num = (value: unknown): number => (typeof value === "number" ? value : Number(value ?? 0));

function record(data: unknown): Record<string, unknown> {
  return (data ?? {}) as Record<string, unknown>;
}

const sumOf = (data: Record<string, unknown>, keys: string[]): number =>
  keys.reduce((total, key) => total + num(data[key]), 0);

export const METRIC_CONFIG: Record<string, MetricGroup[]> = {
  "leads.stats": [
    {
      items: [
        { label: "همه", value: (d) => num(record(d).total), tone: "blue" },
        { label: "لید", value: (d) => num(record(d).lead), tone: "gray" },
        { label: "Funnel 1-1", value: (d) => num(record(d).funnel_1_1), tone: "blue" },
        { label: "Funnel 2-1", value: (d) => num(record(d).funnel_2_1), tone: "blue" },
        { label: "Funnel 2-2", value: (d) => num(record(d).funnel_2_2), tone: "blue" },
        { label: "Funnel 3", value: (d) => num(record(d).funnel_3), tone: "blue" },
        { label: "Funnel 4", value: (d) => num(record(d).funnel_4), tone: "blue" },
        { label: "Funnel 5", value: (d) => num(record(d).funnel_5), tone: "blue" },
        { label: "فاکتورشده", value: (d) => num(record(d).invoiced), tone: "green" },
        { label: "استخر سرد", value: (d) => num(record(d).cold_pool), tone: "sky" },
        { label: "استخر مرگ", value: (d) => num(record(d).death_pool), tone: "gray" },
        { label: "لغوشده", value: (d) => num(record(d).cancelled), tone: "red" },
        { label: "مغایرت اطلاعات", value: (d) => num(record(d).discrepancy), tone: "amber" },
      ],
    },
  ],
  "crm.cartable.stats": [
    {
      items: [
        { label: "همه", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در انتظار ارزیابی", value: (d) => num(record(d).pending_evaluation), tone: "amber" },
        { label: "Funnel 2-1", value: (d) => num(record(d).funnel_2_1), tone: "blue" },
        { label: "Funnel 2-2", value: (d) => num(record(d).funnel_2_2), tone: "blue" },
      ],
    },
  ],
  "sales_meetings.stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "برنامه‌ریزی‌شده", value: (d) => num(record(d).scheduled), tone: "blue" },
        { label: "تکمیل‌شده", value: (d) => num(record(d).completed), tone: "green" },
        { label: "Funnel 3", value: (d) => num(record(d).funnel_3), tone: "blue" },
        { label: "Funnel 4", value: (d) => num(record(d).funnel_4), tone: "blue" },
        { label: "فاکتورشده", value: (d) => num(record(d).invoiced), tone: "green" },
        { label: "لغوشده", value: (d) => num(record(d).cancelled), tone: "red" },
        { label: "عدم حضور مشتری", value: (d) => num(record(d).customer_no_show), tone: "amber" },
        { label: "عدم حضور کارشناس", value: (d) => num(record(d).expert_no_show), tone: "amber" },
        { label: "منقضی", value: (d) => num(record(d).expired), tone: "gray" },
      ],
    },
  ],
  "deliveries.qualification_stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در انتظار", value: (d) => num(record(d).pending), tone: "amber" },
        { label: "تکمیل‌شده", value: (d) => num(record(d).completed), tone: "green" },
      ],
    },
  ],
  "operation_decisions.stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در انتظار", value: (d) => num(record(d).pending), tone: "amber" },
        { label: "تکمیل‌شده", value: (d) => num(record(d).completed), tone: "green" },
      ],
    },
  ],
  "sale_pricing.stats": [
    {
      title: "محصولات",
      items: [
        { label: "کل", value: (d) => num(record(record(d).products).total), tone: "blue" },
        { label: "قیمت‌گذاری‌شده", value: (d) => num(record(record(d).products).priced), tone: "green" },
        { label: "بدون قیمت", value: (d) => num(record(record(d).products).unpriced), tone: "amber" },
        { label: "نیاز به بازبینی", value: (d) => num(record(record(d).products).need_review), tone: "red" },
      ],
    },
    {
      title: "بسته‌ها",
      items: [
        { label: "کل", value: (d) => num(record(record(d).bundles).total), tone: "blue" },
        { label: "فعال", value: (d) => num(record(record(d).bundles).active), tone: "green" },
        { label: "غیرفعال", value: (d) => num(record(record(d).bundles).inactive), tone: "gray" },
        { label: "نیاز به بازبینی", value: (d) => num(record(record(d).bundles).need_review), tone: "red" },
      ],
    },
  ],
  "finance.payments.stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در انتظار", value: (d) => num(record(d).pending), tone: "amber" },
        { label: "مبلغ در انتظار", value: (d) => num(record(d).pending_amount), tone: "amber" },
        { label: "پرداخت‌شده", value: (d) => num(record(d).paid), tone: "green" },
        { label: "سررسید گذشته", value: (d) => num(record(d).overdue), tone: "red" },
        { label: "مبلغ سررسید گذشته", value: (d) => num(record(d).overdue_amount), tone: "red" },
        { label: "برگشتی", value: (d) => num(record(d).bounced), tone: "red" },
        { label: "نیازمند تصمیم", value: (d) => num(record(d).decision_required), tone: "amber" },
      ],
    },
  ],
  "finance.credits.stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در انتظار مالی", value: (d) => num(record(d).awaiting_finance), tone: "amber" },
        { label: "مبلغ در انتظار مالی", value: (d) => num(record(d).awaiting_finance_amount), tone: "amber" },
        { label: "تاییدشده", value: (d) => num(record(d).approved), tone: "green" },
        { label: "مبلغ تاییدشده", value: (d) => num(record(d).approved_amount), tone: "green" },
        { label: "ردشده", value: (d) => num(record(d).rejected), tone: "red" },
        { label: "مبلغ ردشده", value: (d) => num(record(d).rejected_amount), tone: "red" },
      ],
    },
  ],
  "supply_orders.stats": [
    {
      items: [
        {
          label: "کل",
          value: (d) =>
            sumOf(record(d), [
              "new",
              "in_progress",
              "awaiting_supplier",
              "awaiting_warehouse_approval",
              "completed",
            ]),
          tone: "blue",
        },
        { label: "جدید", value: (d) => num(record(d).new), tone: "gray" },
        { label: "در جریان", value: (d) => num(record(d).in_progress), tone: "blue" },
        { label: "در انتظار تامین‌کننده", value: (d) => num(record(d).awaiting_supplier), tone: "amber" },
        { label: "در انتظار تایید انبار", value: (d) => num(record(d).awaiting_warehouse_approval), tone: "amber" },
        { label: "تکمیل‌شده", value: (d) => num(record(d).completed), tone: "green" },
      ],
    },
  ],
  "leads.pool_stats": [
    {
      items: [
        { label: "کل", value: (d) => num(record(d).total), tone: "blue" },
        { label: "در مذاکره", value: (d) => num(record(d).negotiation), tone: "blue" },
        { label: "قابل احیا", value: (d) => num(record(d).revivable), tone: "green" },
        { label: "پیگیری این هفته", value: (d) => num(record(d).follow_up_this_week), tone: "amber" },
        { label: "قابل پیگیری مجدد", value: (d) => num(record(d).refollowable), tone: "sky" },
        { label: "قابل اصلاح", value: (d) => num(record(d).correctable), tone: "purple" },
        { label: "تکراری", value: (d) => num(record(d).duplicate), tone: "gray" },
      ],
    },
  ],
  "finance.coupon_budgets.stats": [
    {
      items: [
        { label: "فروش کل", value: (d) => num(record(d).total_sales), tone: "blue" },
        { label: "بودجه تخصیص‌یافته", value: (d) => num(record(d).allocated_budget), tone: "sky" },
        { label: "بودجه باقی‌مانده", value: (d) => num(record(d).available_budget), tone: "green" },
        { label: "رزروشده", value: (d) => num(record(d).reserved_amount), tone: "amber" },
        { label: "مصرف‌شده", value: (d) => num(record(d).consumed_amount), tone: "purple" },
        { label: "برگشتی", value: (d) => num(record(d).returned_amount), tone: "gray" },
      ],
    },
  ],
};

export type MetricWidgetData =
  | LeadStats
  | CrmCartableStats
  | SalesMeetingStats
  | QualificationStats
  | OperationDecisionStats
  | SalePricingStats
  | FinancePaymentMetrics
  | CreditMetrics
  | SupplyOrderMetrics
  | CouponBudgetSummary
  | Record<string, number>;

// ---- Snapshot chart config ----

export interface ChartDatum {
  name: string;
  value: number;
}

const LEAD_STAGE_ITEMS: { key: keyof LeadStats; label: string }[] = [
  { key: "lead", label: "لید" },
  { key: "funnel_1_1", label: "Funnel 1-1" },
  { key: "funnel_2_1", label: "Funnel 2-1" },
  { key: "funnel_2_2", label: "Funnel 2-2" },
  { key: "funnel_3", label: "Funnel 3" },
  { key: "funnel_4", label: "Funnel 4" },
  { key: "funnel_5", label: "Funnel 5" },
  { key: "invoiced", label: "فاکتورشده" },
  { key: "cold_pool", label: "استخر سرد" },
  { key: "death_pool", label: "استخر مرگ" },
  { key: "cancelled", label: "لغوشده" },
];

export function getSnapshotChartData(key: string, data: unknown): ChartDatum[] {
  switch (key) {
    case "leads.by_stage": {
      const stats = (data ?? {}) as LeadStats;
      return LEAD_STAGE_ITEMS.map(({ key: field, label }) => ({
        name: label,
        value: num(stats[field]),
      }));
    }
    case "suppliers.stats": {
      const stats = (data ?? {}) as SupplierStats;
      return [
        { name: "در انتظار تایید", value: num(stats.pending_approval) },
        { name: "تایید شده", value: num(stats.approved) },
        { name: "رد شده", value: num(stats.rejected) },
      ];
    }
    case "inquiries.stats": {
      const stats = (data ?? {}) as InquiryStats;
      const keys = Object.keys(INQUIRY_STATUS_LABELS) as (keyof typeof INQUIRY_STATUS_LABELS)[];
      return keys.map((status) => ({
        name: INQUIRY_STATUS_LABELS[status],
        value: num(stats[status]),
      }));
    }
    case "production_batches.stats": {
      const stats = (data ?? {}) as ProductionBatchStats;
      return PRODUCTION_BATCH_STATUSES.map((option) => ({
        name: option.label,
        value: num(stats[option.value]),
      }));
    }
    default:
      return [];
  }
}

// ---- List (table) widget config ----

type RowRecord = Record<string, unknown>;

export interface ListRowContent {
  title: string;
  subtitle?: string;
  meta?: string;
  trailing?: React.ReactNode;
  /** Optional avatar initial; derived from the title when omitted. */
  initials?: string;
  tone?: string;
}

export type ListRowRenderer = (row: RowRecord) => ListRowContent;

function text(value: unknown, fallback = "—"): string {
  if (value == null || value === "") return fallback;
  return String(value);
}

function customerName(row: RowRecord): string {
  const customer = row.customer as
    | { legal_name?: string | null; trade_name?: string | null }
    | null
    | undefined;
  return customer?.legal_name ?? customer?.trade_name ?? "—";
}

function inputRequestStatus(status: unknown): React.ReactNode {
  if (status === "approved") return <Badge tone="green">تایید شده</Badge>;
  if (status === "rejected") return <Badge tone="red">رد شده</Badge>;
  return <Badge tone="amber">در انتظار تایید</Badge>;
}

function supplierStatus(status: unknown): React.ReactNode {
  if (status === "approved") return <Badge tone="green">تایید شده</Badge>;
  if (status === "rejected") return <Badge tone="red">رد شده</Badge>;
  return <Badge tone="amber">در انتظار تایید</Badge>;
}

function dataEntryStatus(status: unknown): React.ReactNode {
  if (status === "cancelled") return <Badge tone="red">لغو شده</Badge>;
  if (status === "pending") return <Badge tone="amber">در انتظار</Badge>;
  return <Badge tone="gray">{text(status)}</Badge>;
}

function paymentStatus(status: unknown, label: unknown): React.ReactNode {
  const tone =
    status === "approved" || status === "paid"
      ? "green"
      : status === "rejected"
        ? "red"
        : "amber";
  return <Badge tone={tone}>{text(label ?? status)}</Badge>;
}

function duePaymentBadge(status: unknown, label: unknown): React.ReactNode {
  const tone =
    status === "paid"
      ? "green"
      : status === "overdue" || status === "bounced" || status === "rejected"
        ? "red"
        : status === "cancelled"
          ? "gray"
          : "amber";
  return <Badge tone={tone}>{text(label ?? status)}</Badge>;
}

function trailingValue(primary: React.ReactNode, badge?: React.ReactNode): React.ReactNode {
  return (
    <div className="flex flex-col items-end gap-1">
      {primary}
      {badge}
    </div>
  );
}

export const LIST_CONFIG: Record<string, ListRowRenderer> = {
  "leads.table": (r) => ({
    title: text(
      r.full_name ??
        r.customer_name ??
        (r.customer as { legal_name?: string } | null)?.legal_name,
      "لید بدون نام"
    ),
    subtitle: text(
      r.organization_name ??
        (r.customer as { trade_name?: string | null } | null)?.trade_name,
      ""
    ) || undefined,
    meta: [text(r.stage_label ?? r.stage, ""), formatDate(r.created_at as string | undefined)]
      .filter(Boolean)
      .join(" · "),
    trailing:
      r.score != null ? (
        <span className="rounded-lg bg-gray-50 px-2 py-1 text-xs font-semibold tabular-nums text-gray-700">
          امتیاز {formatNumber(r.score as number)}
        </span>
      ) : undefined,
  }),
  "input_requests.table": (r) => ({
    title: text(r.name, "درخواست بدون نام"),
    subtitle:
      text(r.company ?? r.organizational_unit_label, "") || undefined,
    meta: formatDate(r.created_at as string | undefined),
    trailing: inputRequestStatus(r.status),
  }),
  "crm.cartable.table": (r) => ({
    title: text(r.full_name ?? r.customer_name, "لید بدون نام"),
    subtitle:
      text(
        r.organization_name ??
          (r.customer as { trade_name?: string | null } | null)?.trade_name,
        ""
      ) || undefined,
    meta: text(r.stage_label ?? r.stage, "") || undefined,
    trailing:
      r.score != null ? (
        <span className="rounded-lg bg-gray-50 px-2 py-1 text-xs font-semibold tabular-nums text-gray-700">
          امتیاز {formatNumber(r.score as number)}
        </span>
      ) : undefined,
  }),
  "suppliers.table": (r) => ({
    title: text(r.supplier_name ?? r.legal_name ?? r.name, "تامین‌کننده"),
    subtitle: text(r.contact_mobile, "") || undefined,
    trailing: supplierStatus(r.status),
  }),
  "pre_invoices.table": (r) => ({
    title: text(r.pre_invoice_code, "پیش‌فاکتور"),
    subtitle: customerName(r),
    meta: [text(r.status_label ?? r.stage_label, ""), text(r.issued_at, "")]
      .filter(Boolean)
      .join(" · "),
    trailing: trailingValue(
      <span className="text-sm font-bold tabular-nums text-gray-900">
        {formatMoney(r.total as number | undefined)}
      </span>
    ),
  }),
  "invoices.table": (r) => ({
    title: text(r.pre_invoice_code, "فاکتور"),
    subtitle: customerName(r),
    meta: [text(r.status_label ?? r.stage_label, ""), text(r.issued_at, "")]
      .filter(Boolean)
      .join(" · "),
    trailing: trailingValue(
      <span className="text-sm font-bold tabular-nums text-gray-900">
        {formatMoney(r.total as number | undefined)}
      </span>
    ),
  }),
  "happy_calls.manager.table": (r) => ({
    title: customerName(r),
    subtitle: text(r.pre_invoice_code ?? r.invoice_id, "—"),
    meta: formatDate(r.created_at as string | undefined),
    trailing: <Badge tone="amber">در انتظار تخصیص</Badge>,
  }),
  "finance.approval_queue.table": (r) => ({
    title: customerName(r),
    subtitle: text(r.pre_invoice_code, "—"),
    meta: formatDate(r.created_at as string | undefined),
    trailing: trailingValue(
      <span className="text-sm font-bold tabular-nums text-gray-900">
        {formatMoney(r.current_payment as number | undefined)}
      </span>,
      paymentStatus(r.status, r.status_label)
    ),
  }),
  "data_entry_requests.table": (r) => ({
    title: text(r.name, "درخواست ورود اطلاعات"),
    subtitle:
      (r.product as { name?: string } | null)?.name ?? undefined,
    meta: `تعداد: ${formatNumber(r.quantity as number | undefined)}`,
    trailing: dataEntryStatus(r.status),
  }),
  "design_projects.table": (r) => ({
    title: text(r.product_name, "پروژه طراحی"),
    subtitle: text(r.customer_name, ""),
    meta: `تحویل: ${text(r.delivery_date, "—")}`,
    trailing: <Badge tone="blue">{text(r.status_label, "—")}</Badge>,
  }),
  "finance.payments.table": (r) => {
    const invoice = r.invoice as
      | { pre_invoice_code?: string | null; number?: string | null }
      | null
      | undefined;
    const dueDate = r.due_date ?? r.check_due_date ?? r.payment_date;
    return {
      title: customerName(r),
      subtitle: text(invoice?.pre_invoice_code ?? invoice?.number ?? r.credit_code, "—"),
      meta: [text(r.source_label, ""), formatDate(dueDate as string | undefined)]
        .filter(Boolean)
        .join(" · "),
      trailing: trailingValue(
        <span className="text-sm font-bold tabular-nums text-gray-900">
          {formatMoney(r.amount as number | undefined)}
        </span>,
        duePaymentBadge(r.status, r.status_label)
      ),
    };
  },
  "supply_orders.table": (r) => {
    const supplier = r.supplier as
      | { name?: string | null; legal_name?: string | null }
      | null
      | undefined;
    const orderCode = `سفارش #${formatNumber(r.id as number | undefined)}`;
    return {
      title: text(supplier?.name ?? supplier?.legal_name ?? r.supplier_name, "تامین‌کننده"),
      subtitle: [
        orderCode,
        text(r.current_stage_label ?? r.current_stage_state_label, ""),
      ]
        .filter(Boolean)
        .join(" · "),
      meta: [
        text(r.overall_status_label ?? r.status_label, ""),
        formatDate((r.promised_delivery_date ?? r.expected_date) as string | undefined),
        r.is_delayed ? "تاخیر" : "",
      ]
        .filter(Boolean)
        .join(" · "),
      trailing: (
        <Badge tone={supplyOrderOverallStatusTone(r.overall_status as string | null | undefined)}>
          {text(r.overall_status_label ?? r.status_label, "—")}
        </Badge>
      ),
    };
  },
  "operation_decisions.table": (r) => {
    const batch = r.delayed_batch as
      | { quantity?: number; status_label?: string | null }
      | null
      | undefined;
    const quantity = batch?.quantity ?? r.delayed_quantity;
    return {
      title: text(r.delay_cause_label ?? r.delay_cause, "تصمیم عملیات"),
      subtitle: [
        `فاکتور #${formatNumber(r.invoice_id as number | undefined)}`,
        text(batch?.status_label ?? r.status_label, ""),
      ]
        .filter(Boolean)
        .join(" · "),
      meta: [
        formatNumber(quantity as number | undefined),
        text(r.decided_at ?? r.created_at, ""),
      ]
        .filter(Boolean)
        .join(" · "),
      trailing: (
        <Badge tone={r.status === "pending" ? "amber" : "green"}>
          {text(r.status_label ?? r.status, "—")}
        </Badge>
      ),
    };
  },
  "production.finalized_batches.table": (r) => {
    const invoice = r.invoice as
      | { pre_invoice_code?: string | null; number?: string | null }
      | null
      | undefined;
    const bundle = r.bundle as { name?: string | null } | null | undefined;
    const customer = r.customer as { legal_name?: string | null } | null | undefined;
    const slot = r.slot as
      | { date?: string | null; shift_label?: string | null }
      | null
      | undefined;
    const isDelivered = r.delivery_status === "delivered";
    return {
      title: text(
        bundle?.name ?? customer?.legal_name,
        `بچ #${formatNumber((r.production_number ?? r.id) as number | undefined)}`
      ),
      subtitle:
        text(
          invoice?.pre_invoice_code ??
            (invoice?.number ? `فاکتور #${invoice.number}` : undefined) ??
            customer?.legal_name,
          ""
        ) || undefined,
      meta: [
        text(slot?.date, ""),
        slot?.shift_label ?? "",
        text(r.production_line_label, ""),
        `تولید: ${formatNumber(r.target_quantity as number | undefined)}`,
        `سالم: ${formatNumber(r.healthy_quantity as number | undefined)}`,
      ]
        .filter(Boolean)
        .join(" · "),
      trailing: trailingValue(
        <Badge tone={isDelivered ? "green" : "amber"}>
          {isDelivered ? "تحویل‌شده" : "در انتظار تحویل"}
        </Badge>,
        r.status_label ? <Badge tone="blue">{text(r.status_label)}</Badge> : undefined
      ),
    };
  },
};

export function getListRows(data: unknown): RowRecord[] {
  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as PaginatedResponse<unknown>).data)
  ) {
    return (data as PaginatedResponse<unknown>).data as RowRecord[];
  }
  return [];
}

export function getListTotal(data: unknown): number | undefined {
  const meta = (data as PaginatedResponse<unknown> | null | undefined)?.meta;
  return meta?.total;
}

// Keep row types referenced for config documentation.
export type TableRowTypes =
  | Lead
  | InputRequest
  | Supplier
  | PreInvoiceCard
  | HappyCall
  | FinancePaymentRow
  | FinanceDuePayment
  | SupplyOrder
  | OperationDecision
  | FinalizedBatch
  | DataEntryRequest
  | DesignProjectRow;