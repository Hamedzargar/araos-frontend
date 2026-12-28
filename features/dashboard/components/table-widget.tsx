"use client";

// features/dashboard/components/table-widget.tsx
import { useWidgetData } from "../hooks/use-widget-data";
import {
  LIST_CONFIG,
  formatNumber,
  getListRows,
  getListTotal,
} from "../lib/widget-config";
import { WidgetShell } from "./widget-shell";

function initialsOf(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return "•";
  return trimmed.slice(0, 1);
}

/** Compact list-style presentation for table widgets (no cramped grid). */
export function TableWidget({
  widgetKey,
  fallbackLabel,
}: {
  widgetKey: string;
  fallbackLabel?: string;
}) {
  const { data, isLoading, isError, refetch } = useWidgetData(widgetKey);
  const renderRow = LIST_CONFIG[widgetKey];
  const rows = getListRows(data);
  const total = getListTotal(data);

  return (
    <WidgetShell
      widgetKey={widgetKey}
      fallbackLabel={fallbackLabel}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => refetch()}
    >
      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          موردی برای نمایش وجود ندارد.
        </p>
      ) : (
        <div className="flex h-full flex-col">
          <ul className="-my-1 divide-y divide-gray-100">
            {rows.map((row, index) => {
              const content = renderRow?.(row) ?? {
                title: String(row.name ?? row.id ?? "—"),
              };
              return (
                <li
                  key={String(row.id ?? index)}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-main-50 text-sm font-bold text-main-700">
                    {content.initials ?? initialsOf(content.title)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {content.title}
                    </p>
                    {content.subtitle && (
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {content.subtitle}
                      </p>
                    )}
                    {content.meta && (
                      <p className="mt-0.5 truncate text-[11px] text-gray-400">
                        {content.meta}
                      </p>
                    )}
                  </div>
                  {content.trailing && (
                    <div className="shrink-0 text-left">{content.trailing}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {total != null && (
            <p className="mt-auto pt-3 text-[11px] text-gray-400">
              مجموع: {formatNumber(total)} مورد
            </p>
          )}
        </div>
      )}
    </WidgetShell>
  );
}