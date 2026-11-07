// features/production-monitoring/components/shift-summary-card.tsx
import { Badge } from "@/components/ui/badge";
import { InfoTile } from "@/components/ui/info-tile";
import { Progress } from "@/components/ui/progress";
import { cn, formatPrice } from "@/lib/utils";
import type { MonitoringShift, MonitoringSummary } from "../types";

interface ShiftSummaryCardProps {
  shift: MonitoringShift;
  summary: MonitoringSummary;
}

export function ShiftSummaryCard({ shift, summary }: ShiftSummaryCardProps) {
  const shiftHours = Math.round(shift.shift_minutes / 60);

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
      <div className="flex items-start justify-between border-b border-gray-100 pb-4">
        <Badge
          tone={shift.is_active ? "green" : "gray"}
          className="gap-1.5 px-3 py-1.5 text-[11px]"
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              shift.is_active ? "bg-green-500" : "bg-gray-400"
            )}
          />
          {shift.is_active ? "فعال" : shift.status_label || shift.status}
        </Badge>
        <div className="text-right">
          <h2 className="mb-1 text-base font-bold">
            شیفت جاری: {shift.shift_label}
          </h2>
          <p className="text-xs text-gray-500">
            {shift.weekday_label} {shift.date} • ساعت {shift.shift_start} -{" "}
            {shift.shift_end}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InfoTile
          label="تعداد نیروی فعال"
          value={`${formatPrice(summary.active_headcount)} نفر`}
          hint="نیروهای حاضر در این شیفت"
        />
        <InfoTile
          label="محصولات برنامه‌ریزی‌شده"
          value={`${formatPrice(summary.planned_products)} عدد`}
          hint="جمع سفارش‌های این شیفت"
        />
        <InfoTile
          label="میزان کار مفید"
          value={`${formatPrice(summary.useful_work_minutes)} دقیقه`}
          hint={`${formatPrice(summary.active_headcount)} نفر × ${formatPrice(
            shiftHours
          )} ساعت کاری`}
        />
        <InfoTile
          label="میزان کار رزرو شده"
          value={`${formatPrice(summary.reserved_work_minutes)} دقیقه`}
          hint="جمع حجم کاری برنامه‌ریزی‌شده"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-gray-800">
            پیشرفت کار روزشده این شیفت
          </span>
          <span className="text-gray-500">
            {formatPrice(summary.done_work_minutes)} از{" "}
            {formatPrice(summary.reserved_work_minutes)} دقیقه انجام شده (
            {formatPrice(summary.progress_percent)}٪)
          </span>
        </div>
        <Progress value={summary.progress_percent} tone="green" />
      </div>
    </div>
  );
}
