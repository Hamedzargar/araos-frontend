"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { PERSIAN_WEEKDAYS, type WeeklyHour } from "../types";
import {
  useShowroomSettingsMutations,
  useWeeklyHours,
} from "../hooks/use-showroom-settings";

export function WeeklyHoursTab({ canManage = true }: { canManage?: boolean }) {
  const { data, isLoading } = useWeeklyHours();
  const { saveWeeklyHours } = useShowroomSettingsMutations();
  const [days, setDays] = useState<WeeklyHour[]>([]);
  const [hydrated, setHydrated] = useState(false);

  if (data && !hydrated) {
    setHydrated(true);
    setDays(data);
  }

  const update = (weekday: number, patch: Partial<WeeklyHour>) =>
    setDays((prev) =>
      prev.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d))
    );

  const handleSave = () => {
    if (!canManage) return;
    saveWeeklyHours.mutate(days, {
      onSuccess: () => toast.success("ساعات کاری ذخیره شد"),
      onError: () => toast.error("خطا در ذخیره ساعات کاری"),
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {days.map((day) => (
        <div
          key={day.weekday}
          className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 p-4"
        >
          <span className="w-24 text-sm font-medium text-gray-900">
            {PERSIAN_WEEKDAYS[day.weekday]}
          </span>
          <Toggle
            checked={day.is_open}
            disabled={!canManage}
            onChange={(v) => update(day.weekday, { is_open: v })}
            label={day.is_open ? "باز" : "بسته"}
          />
          {day.is_open && (
            <>
              <Input
                dir="ltr"
                placeholder="09:00"
                disabled={!canManage}
                value={day.start_time ?? ""}
                onChange={(e) =>
                  update(day.weekday, { start_time: e.target.value })
                }
                className="w-28"
              />
              <Input
                dir="ltr"
                placeholder="17:00"
                disabled={!canManage}
                value={day.end_time ?? ""}
                onChange={(e) =>
                  update(day.weekday, { end_time: e.target.value })
                }
                className="w-28"
              />
            </>
          )}
        </div>
      ))}

      {canManage && (
        <div className="flex justify-end">
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saveWeeklyHours.isPending}
          >
            {saveWeeklyHours.isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      )}
    </div>
  );
}
