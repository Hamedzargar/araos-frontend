"use client";

// features/dashboard/components/metric-widget.tsx
import { formatNumber, METRIC_CONFIG, type MetricTone } from "../lib/widget-config";
import { useWidgetData } from "../hooks/use-widget-data";
import { WidgetShell } from "./widget-shell";

const TONE_DOT: Record<MetricTone, string> = {
  default: "bg-gray-300",
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-rose-500",
  blue: "bg-main-600",
  purple: "bg-violet-500",
  teal: "bg-teal-500",
  gray: "bg-gray-400",
  sky: "bg-sky-500",
  orange: "bg-orange-500",
};

const TONE_HERO: Record<MetricTone, string> = {
  default: "bg-main-50 text-main-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-rose-50 text-rose-600",
  blue: "bg-main-50 text-main-600",
  purple: "bg-violet-50 text-violet-600",
  teal: "bg-teal-50 text-teal-600",
  gray: "bg-gray-100 text-gray-600",
  sky: "bg-sky-50 text-sky-600",
  orange: "bg-orange-50 text-orange-600",
};

export function MetricWidget({
  widgetKey,
  fallbackLabel,
}: {
  widgetKey: string;
  fallbackLabel?: string;
}) {
  const { data, isLoading, isError, refetch } = useWidgetData(widgetKey);
  const groups = METRIC_CONFIG[widgetKey] ?? [];
  const record = (data ?? {}) as Record<string, unknown>;

  return (
    <WidgetShell
      widgetKey={widgetKey}
      fallbackLabel={fallbackLabel}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => refetch()}
    >
      <div className="space-y-4">
        {groups.map((group, index) => {
          const [hero, ...secondary] = group.items;
          const heroValue = hero?.value(record) ?? 0;
          return (
            <div
              key={group.title ?? index}
              className={index > 0 ? "border-t border-gray-100 pt-4" : undefined}
            >
              {group.title && (
                <p className="mb-2 text-[11px] font-medium text-gray-400">
                  {group.title}
                </p>
              )}
              {hero && (
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">{hero.label}</p>
                    <p className="mt-1 text-3xl font-bold leading-none tabular-nums text-gray-900">
                      {formatNumber(heroValue)}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      TONE_HERO[hero.tone ?? "default"]
                    }`}
                    aria-hidden
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        TONE_DOT[hero.tone ?? "default"]
                      }`}
                    />
                  </span>
                </div>
              )}
              {secondary.length > 0 && (
                <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
                  {secondary.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            TONE_DOT[item.tone ?? "default"]
                          }`}
                          aria-hidden
                        />
                        <span className="truncate text-[11px] text-gray-500">
                          {item.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-base font-bold tabular-nums text-gray-900">
                        {formatNumber(item.value(record) ?? 0)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {groups.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-500">
            داده‌ای برای نمایش وجود ندارد.
          </p>
        )}
      </div>
    </WidgetShell>
  );
}