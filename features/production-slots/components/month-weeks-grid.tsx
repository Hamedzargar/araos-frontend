"use client";

import type { CapacityPeriodWeek } from "../hooks/use-capacity-period";
import type { ProductionSlot } from "../types";
import { WeekCard } from "./week-card";

interface MonthWeeksGridProps {
  weeks: readonly CapacityPeriodWeek[];
  /** All slots for the month; each card filters its own week. */
  slots: ProductionSlot[];
  criticalRate: number;
  onOpenWeek: (weekIndex: number) => void;
}

export function MonthWeeksGrid({
  weeks,
  slots,
  criticalRate,
  onOpenWeek,
}: MonthWeeksGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {weeks.map((week) => (
        <WeekCard
          key={week.index}
          week={week}
          slots={slots.filter(
            (slot) => slot.date >= week.from && slot.date <= week.to
          )}
          criticalRate={criticalRate}
          onOpenWeek={() => onOpenWeek(week.index)}
        />
      ))}
    </div>
  );
}
