"use client";

// features/dashboard/components/dashboard-widget.tsx
import type { DashboardLayoutItem, DashboardWidgetCatalogItem } from "../types";
import { getAutoSpanClass } from "../lib/widget-registry";
import { ChartWidget } from "./chart-widget";
import { MetricWidget } from "./metric-widget";
import { TableWidget } from "./table-widget";

interface DashboardWidgetProps {
  item: DashboardLayoutItem;
  catalogItem?: DashboardWidgetCatalogItem;
}

function UnknownWidget({ label }: { label: string }) {
  return (
    <section className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-6 text-center">
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      <p className="mt-1 text-xs text-gray-400">نوع این ویجت پشتیبانی نمی‌شود.</p>
    </section>
  );
}

/** Renders one resolved dashboard widget; size auto-arranges by widget shape. */
export function DashboardWidget({ item, catalogItem }: DashboardWidgetProps) {
  const type = catalogItem?.type ?? "metric";
  const spanClass = getAutoSpanClass(item.key, type);

  return (
    <div className={spanClass}>
      {type === "metric" && (
        <MetricWidget widgetKey={item.key} fallbackLabel={catalogItem?.label} />
      )}
      {type === "chart" && (
        <ChartWidget widgetKey={item.key} fallbackLabel={catalogItem?.label} />
      )}
      {(type === "table" || type === "list") && (
        <TableWidget widgetKey={item.key} fallbackLabel={catalogItem?.label} />
      )}
      {type !== "metric" &&
        type !== "chart" &&
        type !== "table" &&
        type !== "list" && (
          <UnknownWidget label={catalogItem?.label ?? item.key} />
        )}
    </div>
  );
}