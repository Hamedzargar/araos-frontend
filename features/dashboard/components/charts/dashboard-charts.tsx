"use client";

// features/dashboard/components/charts/dashboard-charts.tsx
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import type { ChartDatum } from "../../lib/widget-config";
import { formatNumber } from "../../lib/widget-config";
import type { TrendBucket, TrendPoint } from "../../types";

const BAR_TONES = [
  "bg-main-600",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-sky-500",
  "bg-rose-500",
  "bg-teal-500",
  "bg-orange-500",
];

interface BreakdownBarsProps {
  data: ChartDatum[];
  columns?: 1 | 2;
}

/**
 * Indexed bar list for Persian category breakdowns — avoids cramped axis
 * labels and reads naturally right-to-left.
 */
export function BreakdownBars({ data, columns = 1 }: BreakdownBarsProps) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        داده‌ای برای نمایش وجود ندارد.
      </p>
    );
  }
  const max = Math.max(...data.map((datum) => datum.value), 1);

  return (
    <div
      className={cn(
        columns === 2 ? "grid gap-x-6 gap-y-4 sm:grid-cols-2" : "space-y-3.5"
      )}
    >
      {data.map((datum, index) => {
        const width = datum.value > 0 ? Math.max((datum.value / max) * 100, 4) : 0;
        return (
          <div key={datum.name}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="truncate text-xs font-medium text-gray-600">
                {datum.name}
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums text-gray-900">
                {formatNumber(datum.value)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  BAR_TONES[index % BAR_TONES.length]
                )}
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function parseUtcDate(bucket: string): Date | null {
  const parsed = new Date(`${bucket}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Formats an API bucket label (UTC `Y-m-d`) into readable Jalali text. */
export function formatBucketLabel(
  bucket: string,
  granularity: string,
  long = false
): string {
  const date = parseUtcDate(bucket);
  if (!date) return bucket;
  if (granularity === "month") {
    return date.toLocaleDateString("fa-IR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }
  return date.toLocaleDateString("fa-IR", {
    month: long ? "long" : "short",
    day: "numeric",
    ...(long ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

interface TrendChartProps {
  data: TrendPoint[];
  bucket: TrendBucket | string;
  height?: number;
}

/** RTL-friendly trend area chart with Jalali bucket labels and clean axes. */
export function TrendAreaChart({ data, bucket, height = 240 }: TrendChartProps) {
  const gradientId = `trendFill${useId().replace(/:/g, "")}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart
        data={data}
        margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#007bff" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#007bff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 6"
          stroke="#eef2f7"
          vertical={false}
        />
        <XAxis
          dataKey="bucket"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={28}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          tickFormatter={(value) => formatBucketLabel(String(value), bucket)}
        />
        <YAxis
          width={44}
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          tickFormatter={(value) => Number(value).toLocaleString("fa-IR")}
        />
        <Tooltip
          cursor={{ stroke: "#cbd5e1", strokeDasharray: "3 3" }}
          contentStyle={{
            direction: "rtl",
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
            fontSize: 12,
            fontFamily: "inherit",
          }}
          labelStyle={{ color: "#64748b", marginBottom: 4 }}
          labelFormatter={(value) =>
            formatBucketLabel(String(value), bucket, true)
          }
          formatter={(value) => [formatNumber(Number(value)), "تعداد"]}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke="#007bff"
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff", fill: "#007bff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}