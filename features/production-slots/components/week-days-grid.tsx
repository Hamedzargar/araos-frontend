"use client";

import { cn, formatPrice } from "@/lib/utils";
import type { CapacityPeriodDay } from "../hooks/use-capacity-period";
import type { ProductionSlot } from "../types";

interface WeekDaysGridProps {
  days: readonly CapacityPeriodDay[];
  slotsByDate: Record<string, ProductionSlot[]>;
  selectedDate?: string;
  /** Today as a Jalali `YYYY/MM/DD` string; earlier days render read-only. */
  todayDate: string;
  onSelect: (date: string) => void;
}

export function WeekDaysGrid({
  days,
  slotsByDate,
  selectedDate,
  todayDate,
  onSelect,
}: WeekDaysGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 text-center text-xs md:grid-cols-4 lg:grid-cols-7">
      {days.map((day) => {
        const daySlots = slotsByDate[day.date] ?? [];
        const capacity = daySlots.reduce(
          (sum, slot) => sum + slot.total_capacity,
          0
        );
        const selected = day.date === selectedDate;
        const past = day.date < todayDate;

        return (
          <button
            key={day.date}
            type="button"
            onClick={() => onSelect(day.date)}
            className={cn(
              "flex flex-col gap-1 rounded-xl border p-3 transition-colors",
              past
                ? cn(
                    "border-gray-200 bg-gray-50 text-gray-400",
                    selected && "ring-2 ring-gray-300"
                  )
                : selected
                  ? "border-2 border-gray-400 bg-white shadow-sm"
                  : "border-gray-200 bg-white hover:bg-gray-50"
            )}
          >
            <span className={cn("text-sm font-bold", past && "text-gray-500")}>
              {day.weekDay}
            </span>
            <span className={cn(!past && "text-gray-500")}>
              {day.dayNumber} {day.monthName}
            </span>
            <span>ظرفیت: {formatPrice(capacity)} دقیقه</span>
            <span className={cn(!past && "text-gray-500")}>
              {past
                ? "گذشته"
                : daySlots.length > 0
                  ? "روز کاری"
                  : "بدون شیفت"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
