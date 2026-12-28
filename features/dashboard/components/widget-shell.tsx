"use client";

// features/dashboard/components/widget-shell.tsx
import type * as React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { getWidgetDetailHref } from "../lib/widget-registry";
import { getWidgetLabel } from "../lib/widget-config";
import { WidgetIcon } from "./widget-icon";

interface WidgetShellProps {
  widgetKey: string;
  fallbackLabel?: string;
  className?: string;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  /** Hide the «بیشتر» header link (detail page mode). */
  hideMore?: boolean;
  moreHref?: string;
  children: React.ReactNode;
}

export function WidgetShell({
  widgetKey,
  fallbackLabel,
  className,
  isLoading = false,
  isError = false,
  onRetry,
  hideMore = false,
  moreHref,
  children,
}: WidgetShellProps) {
  const label = getWidgetLabel(widgetKey, fallbackLabel);
  const href = moreHref ?? getWidgetDetailHref(widgetKey);

  return (
    <section
      className={cn(
        "flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm",
        className
      )}
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-main-50 text-main-600">
            <WidgetIcon widgetKey={widgetKey} className="h-[18px] w-[18px]" />
          </span>
          <h2 className="truncate text-sm font-semibold text-gray-900">{label}</h2>
        </div>
        {!hideMore && href && (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-gray-500 transition-colors hover:bg-main-50 hover:text-main-700"
          >
            بیشتر
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        )}
      </header>

      <div className="min-h-0 flex-1">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : isError ? (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-sm text-gray-500">
            <span>خطا در دریافت اطلاعات.</span>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 text-xs font-medium text-main-600 hover:text-main-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                تلاش دوباره
              </button>
            )}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}