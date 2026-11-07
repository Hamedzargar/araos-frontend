// features/production-reports/components/report-stat-card.tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ReportStatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  valueClassName?: string;
  children?: ReactNode;
}

export function ReportStatCard({
  label,
  value,
  hint,
  valueClassName,
  children,
}: ReportStatCardProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-gray-200 p-4 text-center">
      <span className="text-[11px] text-gray-500">{label}</span>
      <span className={cn("text-xl font-bold text-gray-900", valueClassName)}>
        {value}
      </span>
      {hint && <span className="text-[10px] text-gray-400">{hint}</span>}
      {children}
    </div>
  );
}
