"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { useCapacityPeriod } from "../hooks/use-capacity-period";

type CapacityPeriod = ReturnType<typeof useCapacityPeriod>;

interface CapacityPlanningSectionProps {
  period: CapacityPeriod;
  workingDays: number;
  activeShifts: number;
  onPublish: () => void;
}

export function CapacityPlanningSection({
  period,
  workingDays,
  activeShifts,
  onPublish,
}: CapacityPlanningSectionProps) {
  const {
    mode,
    setMode,
    month,
    monthOptions,
    selectMonth,
    weeks,
    weekIndex,
    setWeekIndex,
    rangeLabel,
    isCurrentMonth,
    canGoPrevMonth,
    goPrevMonth,
    goNextMonth,
    goToCurrent,
  } = period;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">انتخاب بازه برنامه‌ریزی</h2>
        <Button variant="default" size="sm" onClick={onPublish}>
          انتشار ظرفیت
        </Button>
      </div>

      <SectionCard className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">نوع بازه</span>
            <SegmentedControl
              options={[
                { value: "week", label: "هفته" },
                { value: "month", label: "ماه" },
              ]}
              value={mode}
              onChange={setMode}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevMonth}
              disabled={!canGoPrevMonth}
              className="text-sm text-gray-600 transition-colors hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-gray-600"
            >
              ماه قبل
            </button>
            <div className="w-40">
              <Select
                instanceId="capacity-month"
                options={monthOptions}
                value={monthOptions.find((option) => option.value === month) ?? null}
                onChange={(option) => option && selectMonth(Number(option.value))}
              />
            </div>
            <button
              type="button"
              onClick={goNextMonth}
              className="text-sm text-gray-600 transition-colors hover:text-gray-900"
            >
              ماه بعد
            </button>
            <button
              type="button"
              onClick={goToCurrent}
              disabled={isCurrentMonth}
              className="mr-2 text-xs font-medium text-main-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:no-underline"
            >
              بازگشت به سال جاری
            </button>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-200" />

        {mode === "week" && (
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold">هفته</h3>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
              {weeks.map((week) => {
                const active = week.index === weekIndex;
                return (
                  <button
                    key={week.index}
                    type="button"
                    onClick={() => setWeekIndex(week.index)}
                    className={cn(
                      "rounded-lg border py-3 text-center text-sm transition-colors",
                      active
                        ? "border-transparent bg-gray-600 text-white shadow-sm"
                        : "border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    {week.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
          <Info className="h-4 w-4 shrink-0 text-gray-500" />
          بازه انتخابی: {rangeLabel} — {workingDays} روز کاری، {activeShifts} شیفت
          فعال.
        </div>
      </SectionCard>
    </div>
  );
}
