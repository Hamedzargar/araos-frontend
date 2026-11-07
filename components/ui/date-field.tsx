"use client";

import { useMemo } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { cn, toEnglishDigits } from "@/lib/utils";

interface DateFieldProps {
  /** Jalali date string in `format` (e.g. "۱۴۰۵/۰۲/۱۲"). */
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** Display/output format. Defaults to the Jalali `YYYY/MM/DD` used by the API. */
  format?: string;
  /** Earliest selectable Jalali date (`YYYY/MM/DD`); earlier days are disabled. */
  minDate?: string | null;
  /** Latest selectable Jalali date (`YYYY/MM/DD`); later days are disabled. */
  maxDate?: string | null;
}

/** Parses a Jalali `YYYY/MM/DD` string into a Persian `DateObject`. */
function toPersianDate(value?: string | null): DateObject | undefined {
  if (!value) return undefined;
  const parsed = new DateObject({
    date: value,
    calendar: persian,
    locale: persian_fa,
  });
  return parsed.isValid ? parsed : undefined;
}

/**
 * Reusable Jalali (Persian) date field built on `react-multi-date-picker`.
 * Controlled `value`/`onChange` string pair so it drops into any form.
 */
export function DateField({
  value,
  onChange,
  placeholder = "انتخاب تاریخ...",
  disabled = false,
  id,
  className,
  format = "YYYY/MM/DD",
  minDate,
  maxDate,
}: DateFieldProps) {
  const dateValue = useMemo(() => toPersianDate(value), [value]);
  const minDateValue = useMemo(() => toPersianDate(minDate), [minDate]);
  const maxDateValue = useMemo(() => toPersianDate(maxDate), [maxDate]);

  return (
    <DatePicker
      id={id}
      value={dateValue}
      onChange={(date) => onChange(date ? toEnglishDigits(date.format(format)) : "")}
      calendar={persian}
      locale={persian_fa}
      format={format}
      minDate={minDateValue}
      maxDate={maxDateValue}
      calendarPosition="bottom-start"
      disabled={disabled}
      placeholder={placeholder}
      inputClass={cn(
        "w-full rounded-lg border border-zinc-200 bg-white py-2.5 px-3 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900",
        disabled && "cursor-not-allowed bg-zinc-50 text-zinc-400",
        className
      )}
      containerStyle={{
        width: "100%"
      }}
    />
  );
}
