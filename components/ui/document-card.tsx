import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface DocumentCardProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  /** Renders a link when provided, otherwise a button using `onAction`. */
  href?: string;
  onAction?: () => void;
  className?: string;
}

/** Bordered document row with a title/subtitle and a view action. */
export function DocumentCard({
  title,
  subtitle,
  actionLabel = "مشاهده سند",
  href,
  onAction,
  className,
}: DocumentCardProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3",
        className
      )}
    >
      <div className="flex flex-col gap-0.5 text-right">
        <span className="text-xs font-bold text-gray-900">{title}</span>
        {subtitle && (
          <span className="text-[11px] text-gray-500" dir="auto">
            {subtitle}
          </span>
        )}
      </div>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-xs text-gray-700 transition-colors hover:bg-gray-50"
        >
          {actionLabel}
        </a>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
