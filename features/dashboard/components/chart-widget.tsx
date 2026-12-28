"use client";

// features/dashboard/components/chart-widget.tsx
import { Loader2 } from "lucide-react";
import { useTrend } from "../hooks/use-dashboard";
import { useWidgetData } from "../hooks/use-widget-data";
import {
  getSnapshotChartData,
  formatNumber,
} from "../lib/widget-config";
import { TREND_WIDGET_CONFIG } from "../lib/widget-registry";
import type { PreInvoiceTrendParams, TrendParams } from "../types";
import { BreakdownBars, TrendAreaChart } from "./charts/dashboard-charts";
import { WidgetShell } from "./widget-shell";

export function TrendChartBody({
  widgetKey,
  range,
  height = 210,
}: {
  widgetKey: string;
  range?: { from: string; to: string; bucket: "day" | "week" | "month" };
  height?: number;
}) {
  const config = TREND_WIDGET_CONFIG[widgetKey];
  const params: TrendParams | PreInvoiceTrendParams | undefined = !config
    ? undefined
    : config.source === "pre_invoices"
      ? { ...(range ?? {}), type: config.type === "invoice" ? "invoice" : "pre_invoice" }
      : range;
  const { data, isLoading, isError, refetch } = useTrend(
    config?.source ?? "leads",
    params,
    Boolean(config)
  );

  if (!config) return null;
  const series = data?.series ?? [];

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between">
        <p className="text-xs text-gray-500">مجموع در بازه</p>
        <p className="text-lg font-bold tabular-nums text-gray-900">
          {formatNumber(data?.total ?? 0)}
        </p>
      </div>
      {isLoading ? (
        <div className="flex h-60 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : isError ? (
        <div className="flex h-60 flex-col items-center justify-center gap-2 text-sm text-gray-500">
          <span>خطا در دریافت روند.</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-medium text-main-600 hover:text-main-700"
          >
            تلاش دوباره
          </button>
        </div>
      ) : series.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          داده‌ای برای نمایش وجود ندارد.
        </p>
      ) : (
        <TrendAreaChart data={series} bucket={data?.bucket ?? "day"} height={height} />
      )}
    </div>
  );
}

function SnapshotChartBody({
  widgetKey,
  fallbackLabel,
}: {
  widgetKey: string;
  fallbackLabel?: string;
}) {
  const { data, isLoading, isError, refetch } = useWidgetData(widgetKey);
  const chartData = getSnapshotChartData(widgetKey, data);
  const dense = chartData.length > 6;

  return (
    <WidgetShell
      widgetKey={widgetKey}
      fallbackLabel={fallbackLabel}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => refetch()}
    >
      <BreakdownBars data={chartData} columns={dense ? 2 : 1} />
    </WidgetShell>
  );
}

export function ChartWidget({
  widgetKey,
  fallbackLabel,
}: {
  widgetKey: string;
  fallbackLabel?: string;
}) {
  const isTrend = Boolean(TREND_WIDGET_CONFIG[widgetKey]);
  if (isTrend) {
    return (
      <WidgetShell widgetKey={widgetKey} fallbackLabel={fallbackLabel}>
        <TrendChartBody widgetKey={widgetKey} />
      </WidgetShell>
    );
  }
  return <SnapshotChartBody widgetKey={widgetKey} fallbackLabel={fallbackLabel} />;
}