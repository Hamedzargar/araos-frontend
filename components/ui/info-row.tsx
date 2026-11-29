import * as React from "react";
import { cn } from "@/lib/utils";

interface InfoRowProps {
  label: React.ReactNode;
  value?: React.ReactNode;
  className?: string;
  valueClassName?: string;
}

/** Label/value description row used across detail and profile screens. */
export function InfoRow({
  label,
  value,
  className,
  valueClassName,
}: InfoRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0",
        className
      )}
    >
      <span className="text-gray-500">{label}</span>
      <span className={cn("font-medium text-gray-900", valueClassName)}>
        {value || "—"}
      </span>
    </div>
  );
}
