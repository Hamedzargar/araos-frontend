"use client";

import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { CapacityPeriodWeek } from "../hooks/use-capacity-period";
import type { ProductionSlot } from "../types";
import { CapacityBar } from "./capacity-bar";

interface WeekCardProps {
  week: CapacityPeriodWeek;
  /** Slots whose date falls inside the week's range. */
  slots: ProductionSlot[];
  criticalRate: number;
  onOpenWeek: () => void;
}

/** Month-mode summary of a single week's aggregated capacity. */
export function WeekCard({
  week,
  slots,
  criticalRate,
  onOpenWeek,
}: WeekCardProps) {
  const total = slots.reduce((sum, slot) => sum + slot.total_capacity, 0);
  const critical = slots.reduce((sum, slot) => sum + slot.critical_capacity, 0);
  const autoCeiling = slots.reduce((sum, slot) => sum + slot.auto_ceiling, 0);
  const consumed = slots.reduce((sum, slot) => sum + slot.consumed_capacity, 0);
  const remaining = slots.reduce(
    (sum, slot) => sum + slot.remaining_capacity,
    0
  );
  const activeShifts = slots.filter((slot) => slot.status === "open").length;
  const reservedPercent =
    autoCeiling > 0 ? Math.round((consumed / autoCeiling) * 100) : 0;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between border-b border-dashed border-gray-200 pb-2">
        <h3 className="text-sm font-bold">{week.cardLabel}</h3>
        <Badge tone="gray">{activeShifts} شیفت فعال</Badge>
      </div>

      <div className="mt-1 grid grid-cols-2 gap-2">
        <div className="flex flex-col rounded-lg bg-gray-50 p-2 text-center">
          <span className="mb-1 text-[10px] text-gray-500">ظرفیت کل</span>
          <span className="text-xs font-bold">{formatPrice(total)} دقیقه</span>
        </div>
        <div className="flex flex-col rounded-lg bg-gray-50 p-2 text-center">
          <span className="mb-1 text-[10px] text-gray-500">
            قابل استفاده سیستم
          </span>
          <span className="text-xs font-bold">
            {formatPrice(autoCeiling)} دقیقه
          </span>
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-1 text-[11px]">
        <div className="mb-1 flex justify-between font-bold">
          <span>ظرفیت هفته:</span>
          <span>{formatPrice(total)} دقیقه</span>
        </div>
        <CapacityBar
          consumed={consumed}
          remaining={remaining}
          critical={critical}
          criticalRate={criticalRate}
        />
      </div>

      <div className="mt-2 flex items-center gap-1 rounded-lg bg-gray-50 p-2 text-[11px] text-gray-600">
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>{reservedPercent}٪ از ظرفیت قابل استفاده سیستمی رزرو شده</span>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="mt-1 w-full"
        onClick={onOpenWeek}
      >
        باز کردن هفته
      </Button>
    </div>
  );
}
