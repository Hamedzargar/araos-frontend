"use client";

// features/dashboard/components/chart-detail.tsx
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  canAny,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useDashboardCatalog,
  useTrend,
} from "../hooks/use-dashboard";
import { useWidgetData } from "../hooks/use-widget-data";
import {
  formatNumber,
  getSnapshotChartData,
  getWidgetLabel,
} from "../lib/widget-config";
import {
  CHART_WIDGET_KEYS,
  SNAPSHOT_CHART_KEYS,
  TREND_WIDGET_CONFIG,
} from "../lib/widget-registry";
import type {
  PreInvoiceTrendParams,
  TrendBucket,
  TrendParams,
} from "../types";
import { BreakdownBars, TrendAreaChart } from "./charts/dashboard-charts";
import { WidgetIcon } from "./widget-icon";

const RANGE_OPTIONS: readonly { value: string; label: string }[] = [
  { value: "7", label: "۷ روز" },
  { value: "30", label: "۳۰ روز" },
  { value: "90", label: "۹۰ روز" },
  { value: "365", label: "۱ سال" },
];

const BUCKET_OPTIONS: readonly { value: TrendBucket; label: string }[] = [
  { value: "day", label: "روزانه" },
  { value: "week", label: "هفتگی" },
  { value: "month", label: "ماهانه" },
];

function toUtcDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getRange(days: number): { from: string; to: string } {
  const now = new Date();
  const toDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const fromDate = new Date(toDate.getTime());
  fromDate.setUTCDate(fromDate.getUTCDate() - (days - 1));
  return { from: toUtcDateString(fromDate), to: toUtcDateString(toDate) };
}

function TrendDetail({ widgetKey }: { widgetKey: string }) {
  const config = TREND_WIDGET_CONFIG[widgetKey];
  const [rangeDays, setRangeDays] = useState<string>("30");
  const [bucket, setBucket] = useState<TrendBucket>("day");

  const range = useMemo(() => getRange(Number(rangeDays)), [rangeDays]);
  const params: TrendParams | PreInvoiceTrendParams =
    config?.source === "pre_invoices"
      ? {
          ...range,
          bucket,
          type: config.type === "invoice" ? "invoice" : "pre_invoice",
        }
      : { ...range, bucket };

  const { data, isLoading, isError, refetch } = useTrend(
    config?.source ?? "leads",
    params,
    Boolean(config)
  );
  const series = data?.series ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500">بازه:</span>
          <SegmentedControl
            options={RANGE_OPTIONS}
            value={rangeDays}
            onChange={setRangeDays}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500">باکت:</span>
          <SegmentedControl
            options={BUCKET_OPTIONS}
            value={bucket}
            onChange={setBucket}
          />
        </div>
      </div>

      <SectionCard
        title={
          <span className="flex items-center justify-between gap-4">
            <span>نمودار روند</span>
            <span className="text-xs font-normal text-gray-500">
              مجموع بازه: {formatNumber(data?.total ?? 0)}
            </span>
          </span>
        }
      >
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-main-500" />
          </div>
        ) : isError ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-sm text-gray-500">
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
          <p className="py-16 text-center text-sm text-gray-500">
            داده‌ای برای نمایش وجود ندارد.
          </p>
        ) : (
          <TrendAreaChart
            data={series}
            bucket={data?.bucket ?? bucket}
            height={320}
          />
        )}
        {data && (
          <p className="mt-2 text-xs text-gray-400">
            بازه: {data.from} تا {data.to}
          </p>
        )}
      </SectionCard>

      {series.length > 0 && (
        <SectionCard title="جزئیات بازه‌ها">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[360px] text-right text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-500">
                  <th className="px-2 py-2 font-medium">بازه</th>
                  <th className="px-2 py-2 font-medium">تعداد</th>
                </tr>
              </thead>
              <tbody>
                {series.map((point) => (
                  <tr key={point.bucket} className="border-b border-gray-50 last:border-0">
                    <td className="px-2 py-2 text-gray-700" dir="ltr">
                      {point.bucket}
                    </td>
                    <td className="px-2 py-2 text-gray-700">
                      {formatNumber(point.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}

function SnapshotDetail({ widgetKey }: { widgetKey: string }) {
  const { data, isLoading, isError, refetch } = useWidgetData(widgetKey);
  const chartData = getSnapshotChartData(widgetKey, data);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-main-500" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 text-sm text-gray-500">
        <span>خطا در دریافت اطلاعات.</span>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-xs font-medium text-main-600 hover:text-main-700"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SectionCard title="جزئیات وضعیت">
        <BreakdownBars
          data={chartData}
          columns={chartData.length > 6 ? 2 : 1}
        />
      </SectionCard>
    </div>
  );
}

export function ChartDetail({ widgetKey }: { widgetKey: string }) {
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();
  const { data: catalog, isLoading: catalogLoading } = useDashboardCatalog();
  const catalogItem = catalog?.widgets.find((widget) => widget.key === widgetKey);

  const backLink = (
    <Link
      href="/dashboard"
      className="inline-flex items-center gap-1 text-xs font-medium text-main-600 hover:text-main-700"
    >
      <ArrowRight className="h-3.5 w-3.5" />
      بازگشت به داشبورد
    </Link>
  );

  if (permissionsLoading || catalogLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!CHART_WIDGET_KEYS.has(widgetKey) || !catalogItem) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          ویجت مورد نظر یافت نشد.
        </p>
      </div>
    );
  }

  const allowed = canAny(permissions, catalogItem.required_permissions);
  if (!allowed) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده این بخش نیستید.
        </p>
      </div>
    );
  }

  const isTrend = TREND_WIDGET_CONFIG[widgetKey] !== undefined;
  const isSnapshot = SNAPSHOT_CHART_KEYS.has(widgetKey);

  return (
    <div className="w-full space-y-6">
      {backLink}
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-main-50 text-main-600">
          <WidgetIcon widgetKey={widgetKey} className="h-5 w-5" />
        </span>
        <h1 className="text-2xl font-bold text-zinc-900">
          {getWidgetLabel(widgetKey, catalogItem.label)}
        </h1>
      </div>
      {isTrend && <TrendDetail widgetKey={widgetKey} />}
      {isSnapshot && <SnapshotDetail widgetKey={widgetKey} />}
      {!isTrend && !isSnapshot && (
        <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          نوع این نمودار پشتیبانی نمی‌شود.
        </p>
      )}
    </div>
  );
}

