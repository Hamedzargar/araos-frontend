"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  canManageProductionSlots,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCapacityPeriod } from "../hooks/use-capacity-period";
import {
  useProductionConfig,
  useProductionSlotMutations,
  useProductionSlots,
} from "../hooks/use-production-slots";
import type {
  OpenShiftPayload,
  ProductionSlot,
  UpdateShiftPayload,
} from "../types";
import { CapacityPlanningSection } from "./capacity-planning-section";
import { MonthWeeksGrid } from "./month-weeks-grid";
import { ShiftCard } from "./shift-card";
import { WeekDaysGrid } from "./week-days-grid";

function groupByDate(slots: ProductionSlot[]) {
  return slots.reduce<Record<string, ProductionSlot[]>>((acc, slot) => {
    (acc[slot.date] ??= []).push(slot);
    return acc;
  }, {});
}

export function ProductionSlotsPage() {
  const period = useCapacityPeriod();
  const { data: config, isLoading: isConfigLoading } = useProductionConfig();
  const { data: slotsData, isLoading: isSlotsLoading } = useProductionSlots({
    from: period.range.from,
    to: period.range.to,
    per_page: 100,
  });
  const { openShift, updateShift } = useProductionSlotMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageProductionSlots(permissions);
  const [selectedDate, setSelectedDate] = useState<string>();

  const slots = useMemo(() => slotsData?.data ?? [], [slotsData]);
  const slotsByDate = useMemo(() => groupByDate(slots), [slots]);

  const selectedDay =
    period.days.find((day) => day.date === selectedDate) ??
    period.days.find((day) => day.date === period.todayDate) ??
    period.days[0];
  const effectiveDate = selectedDay?.date;
  const isPastDay = effectiveDate ? effectiveDate < period.todayDate : false;

  const daySlots = effectiveDate ? slotsByDate[effectiveDate] ?? [] : [];
  const activeShifts = daySlots.filter((slot) => slot.status === "open").length;

  const openSlots = slots.filter((slot) => slot.status === "open");
  const rangeActiveShifts = openSlots.length;
  const workingDays = new Set(openSlots.map((slot) => slot.date)).size;

  const isPending = openShift.isPending || updateShift.isPending;
  const criticalRate = config?.critical_rate ?? 0.3;

  const handleOpen = (payload: OpenShiftPayload) => {
    openShift.mutate(payload, {
      onSuccess: () => toast.success("شیفت باز شد"),
      onError: () => toast.error("خطا در باز کردن شیفت"),
    });
  };

  const handleUpdate = (id: number, payload: UpdateShiftPayload) => {
    updateShift.mutate(
      { id, payload },
      {
        onSuccess: () => toast.success("شیفت به‌روزرسانی شد"),
        onError: () => toast.error("خطا در به‌روزرسانی شیفت"),
      }
    );
  };

  const handleOpenWeek = (weekIndex: number) => {
    period.setWeekIndex(weekIndex);
    period.setMode("week");
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <PageHeader
        title="برنامه‌ریزی ظرفیت شیفت‌ها"
        description="انتخاب بازه هفتگی/ماهانه توسط مدیر تولید، فعال‌سازی شیفت‌ها و ثبت نفرات و ساعات کاری"
      />

      <div className="h-px w-full bg-gray-200" />

      <Alert>
        ظرفیت هر شیفت به‌صورت سیستمی از حاصل‌ضرب «تعداد نفرات × ساعت کاری»
        محاسبه می‌شود. {Math.round(criticalRate * 100)}٪ از ظرفیت هر شیفت به‌عنوان
        ذخیره احتیاطی کنار گذاشته می‌شود و فقط{" "}
        {Math.round((1 - criticalRate) * 100)}٪ باقی‌مانده قابل برنامه‌ریزی است.
      </Alert>

      <CapacityPlanningSection
        period={period}
        workingDays={workingDays}
        activeShifts={rangeActiveShifts}
      />

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold">
          {period.mode === "week"
            ? "شیفت‌ها و تعداد نفرات هر روز"
            : "شیفت‌ها و تعداد نفرات هر هفته"}
        </h2>

        {period.mode === "week" ? (
          <>
            <WeekDaysGrid
              days={period.days}
              slotsByDate={slotsByDate}
              selectedDate={effectiveDate}
              todayDate={period.todayDate}
              onSelect={setSelectedDate}
            />

            <div className="flex items-center justify-between">
              <Badge tone="gray">{activeShifts} شیفت فعال</Badge>
              <h3 className="text-sm font-bold">
                شیفت‌های {selectedDay?.weekDay} {selectedDay?.dayNumber}{" "}
                {selectedDay?.monthName}
              </h3>
            </div>

            {isConfigLoading ? (
              <p className="text-sm text-gray-500">
                در حال دریافت تنظیمات شیفت‌ها...
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {(config?.shifts ?? []).map((shift) => (
                  <ShiftCard
                    key={shift.value}
                    date={effectiveDate ?? ""}
                    shift={shift}
                    slot={daySlots.find((slot) => slot.shift === shift.value)}
                    criticalRate={criticalRate}
                    isPending={isPending}
                    readOnly={isPastDay || !canManage}
                    onOpen={handleOpen}
                    onUpdate={handleUpdate}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <MonthWeeksGrid
            weeks={period.weeks}
            slots={slots}
            criticalRate={criticalRate}
            onOpenWeek={handleOpenWeek}
          />
        )}

        {isSlotsLoading && (
          <p className="text-xs text-gray-400">در حال دریافت شیفت‌ها...</p>
        )}
      </div>
    </div>
  );
}
