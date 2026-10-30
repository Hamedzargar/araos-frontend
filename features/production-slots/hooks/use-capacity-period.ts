// features/production-slots/hooks/use-capacity-period.ts
"use client";

import { useMemo, useState } from "react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { toEnglishDigits } from "@/lib/utils";

export type CapacityPeriodMode = "week" | "month";

export interface CapacityPeriodDay {
  /** Jalali `YYYY/MM/DD` with ASCII digits (API-ready). */
  date: string;
  weekDay: string;
  dayNumber: number;
  monthName: string;
}

export interface CapacityPeriodWeek {
  index: number;
  /** Short label for the week picker, e.g. "هفته ۲ (۸-۱۴)". */
  label: string;
  /** Full label for the month week card, e.g. "هفته دوم مرداد (۸-۱۴)". */
  cardLabel: string;
  startDay: number;
  endDay: number;
  from: string;
  to: string;
}

const WEEK_ORDINALS = ["اول", "دوم", "سوم", "چهارم", "پنجم", "ششم"];

function makeDate(year: number, month: number, day: number) {
  return new DateObject({
    year,
    month,
    day,
    calendar: persian,
    locale: persian_fa,
  });
}

function toApiDate(date: DateObject) {
  return toEnglishDigits(date.format("YYYY/MM/DD"));
}

/**
 * Client-side planning period for the capacity screen. Weeks are fixed 7-day
 * blocks of the Jalali month (1-7, 8-14, …); the whole month is the range in
 * month mode. Nothing here is persisted — it only drives the slot query.
 */
export function useCapacityPeriod() {
  const today = useMemo(
    () => new DateObject({ calendar: persian, locale: persian_fa }),
    []
  );
  /** Week block (1-7, 8-14, …) that contains today. */
  const currentWeekIndex = Math.ceil(today.day / 7);
  const [mode, setMode] = useState<CapacityPeriodMode>("week");
  const [year, setYear] = useState(today.year);
  const [month, setMonth] = useState(today.month.number);
  const [weekIndex, setWeekIndex] = useState(currentWeekIndex);

  const monthLength = useMemo(
    () => makeDate(year, month, 1).month.length,
    [year, month]
  );
  const monthName = useMemo(
    () => makeDate(year, month, 1).month.name,
    [year, month]
  );

  const weeks = useMemo<CapacityPeriodWeek[]>(() => {
    const result: CapacityPeriodWeek[] = [];
    for (let start = 1; start <= monthLength; start += 7) {
      const end = Math.min(start + 6, monthLength);
      const index = result.length + 1;
      result.push({
        index,
        label: `هفته ${index} (${start}-${end})`,
        cardLabel: `هفته ${WEEK_ORDINALS[index - 1] ?? index} ${monthName} (${start}-${end})`,
        startDay: start,
        endDay: end,
        from: toApiDate(makeDate(year, month, start)),
        to: toApiDate(makeDate(year, month, end)),
      });
    }
    return result;
  }, [year, month, monthLength, monthName]);

  const activeWeek = weeks.find((week) => week.index === weekIndex) ?? weeks[0];

  const range = useMemo(() => {
    if (mode === "month") {
      return {
        from: toApiDate(makeDate(year, month, 1)),
        to: toApiDate(makeDate(year, month, monthLength)),
      };
    }
    return { from: activeWeek.from, to: activeWeek.to };
  }, [mode, year, month, monthLength, activeWeek]);

  const days = useMemo<CapacityPeriodDay[]>(() => {
    const startDay = mode === "month" ? 1 : activeWeek.startDay;
    const endDay = mode === "month" ? monthLength : activeWeek.endDay;
    const result: CapacityPeriodDay[] = [];
    for (let day = startDay; day <= endDay; day += 1) {
      const date = makeDate(year, month, day);
      result.push({
        date: toApiDate(date),
        weekDay: date.weekDay.name,
        dayNumber: day,
        monthName: date.month.name,
      });
    }
    return result;
  }, [mode, year, month, monthLength, activeWeek]);

  const monthOptions = useMemo(
    () =>
      makeDate(year, 1, 1).months.map((item) => ({
        value: item.number,
        label: `${item.name} ${year}`,
      })),
    [year]
  );

  const rangeLabel =
    mode === "month"
      ? `کل ${monthName} (${monthLength} روز)`
      : `${activeWeek.startDay} تا ${activeWeek.endDay} ${monthName}`;

  /** Today as a Jalali `YYYY/MM/DD` string (ASCII digits). */
  const todayDate = useMemo(() => toApiDate(today), [today]);
  const isCurrentMonth = year === today.year && month === today.month.number;
  const canGoPrevMonth =
    year > today.year ||
    (year === today.year && month > today.month.number);

  /** Current month defaults to the week holding today; other months start at week 1. */
  const defaultWeekFor = (targetYear: number, targetMonth: number) =>
    targetYear === today.year && targetMonth === today.month.number
      ? currentWeekIndex
      : 1;

  const selectMonth = (nextMonth: number) => {
    setMonth(nextMonth);
    setWeekIndex(defaultWeekFor(year, nextMonth));
  };

  const goPrevMonth = () => {
    if (!canGoPrevMonth) return;
    const prevYear = month === 1 ? year - 1 : year;
    const prevMonth = month === 1 ? 12 : month - 1;
    setYear(prevYear);
    setMonth(prevMonth);
    setWeekIndex(defaultWeekFor(prevYear, prevMonth));
  };

  const goNextMonth = () => {
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    setYear(nextYear);
    setMonth(nextMonth);
    setWeekIndex(defaultWeekFor(nextYear, nextMonth));
  };

  const goToCurrent = () => {
    setYear(today.year);
    setMonth(today.month.number);
    setWeekIndex(currentWeekIndex);
  };

  return {
    mode,
    setMode,
    year,
    month,
    monthName,
    monthLength,
    monthOptions,
    selectMonth,
    weeks,
    weekIndex,
    setWeekIndex,
    activeWeek,
    range,
    rangeLabel,
    days,
    todayDate,
    isCurrentMonth,
    canGoPrevMonth,
    goPrevMonth,
    goNextMonth,
    goToCurrent,
  };
}
