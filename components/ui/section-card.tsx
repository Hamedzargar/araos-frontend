import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: React.ReactNode;
  className?: string;
  /**
   * "plain" keeps the inline title used across admin detail pages.
   * "bar" renders a full-width gray header bar (shop/PDP style).
   * "bordered" renders a white header with a bottom divider and optional action.
   */
  headerStyle?: "plain" | "bar" | "bordered";
  /** Rendered opposite the title in the bar/bordered header (e.g. filters, actions). */
  action?: React.ReactNode;
  /** Extra classes for the content wrapper (e.g. "p-0" for a flush table). */
  contentClassName?: string;
  children: React.ReactNode;
}

/** Bordered white section with an optional title, shared across detail pages. */
export function SectionCard({
  title,
  className,
  headerStyle = "plain",
  action,
  contentClassName,
  children,
}: SectionCardProps) {
  if (headerStyle === "bar") {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-gray-200",
          className
        )}
      >
        {(title || action) && (
          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 bg-gray-50 px-6 py-3 sm:flex-row sm:items-center">
            {title && (
              <div className="text-sm font-bold text-gray-900">{title}</div>
            )}
            {action}
          </div>
        )}
        <div className={cn("p-6", contentClassName)}>{children}</div>
      </div>
    );
  }

  if (headerStyle === "bordered") {
    return (
      <div className={cn("rounded-xl border border-gray-200 p-6", className)}>
        {(title || action) && (
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
            {title && (
              <h2 className="text-sm font-bold text-gray-900">{title}</h2>
            )}
            {action}
          </div>
        )}
        <div className={cn("pt-4", contentClassName)}>{children}</div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border border-gray-200 p-5", className)}>
      {title && (
        <h3 className="mb-3 text-base font-semibold text-gray-900">{title}</h3>
      )}
      {children}
    </div>
  );
}
