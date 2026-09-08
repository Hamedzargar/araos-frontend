"use client";

import { useState } from "react";
import Select from "react-select";
import { WEIGHT_UNITS } from "../schemas/product.schema";
import { Toggle } from "@/components/ui/toggle";

interface WeightConverterProps {
  value: {
    weight_enabled: boolean;
    weight_value: number | null | undefined;
    weight_unit: string;
    weight_kg: number | null | undefined;
  };
  onChange: (patch: {
    weight_enabled?: boolean;
    weight_value?: number | null;
    weight_unit?: string;
    weight_kg?: number | null;
  }) => void;
}

const selectClassNames = {
  control: () =>
    "text-sm !bg-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-700 !rounded-md",
  menu: () => "dark:!bg-zinc-800 border dark:!border-zinc-700 z-20",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 dark:!bg-zinc-700 !text-gray-900 dark:!text-white"
        : "!text-gray-900 dark:!text-white",
  input: () => "dark:!text-white",
  singleValue: () => "dark:!text-white",
  placeholder: () => "text-gray-400",
};

/**
 * Two-way weight converter. Primary input is (value, unit); the kg output is
 * always computed and stored in `weight_kg`. On unit change, when a kg value
 * already exists (edit mode) and the value field is empty, it back-converts
 * from kg so the user sees the number in the new unit and can edit it.
 */
export function WeightConverter({ value, onChange }: WeightConverterProps) {
  const [touchedUnit, setTouchedUnit] = useState<string | null>(null);

  const factorOf = (unit: string) =>
    WEIGHT_UNITS.find((u) => u.value === unit)?.factor ?? 1;

  const handleUnitChange = (unit: string) => {
    const next: Parameters<typeof onChange>[0] = { weight_unit: unit };
    const fromFactor = factorOf(value.weight_unit || "kg");
    const currentKg = value.weight_kg;
    // If the user has already entered a number in the old unit, convert it.
    if (value.weight_value != null && value.weight_value !== 0) {
      const kg = value.weight_value * fromFactor;
      next.weight_value = round(kg / factorOf(unit));
      next.weight_kg = round(kg);
    } else if (currentKg != null && currentKg !== 0) {
      // Edit mode: read from stored kg, show in the new unit.
      next.weight_kg = round(currentKg);
      next.weight_value = round(currentKg / factorOf(unit));
    }
    setTouchedUnit(unit);
    onChange(next);
  };

  const handleValueChange = (raw: string) => {
    const num = raw === "" ? null : Number(raw);
    const kg = num == null ? null : round(num * factorOf(value.weight_unit || "kg"));
    onChange({ weight_value: num, weight_kg: kg });
  };

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">وزن</h3>
        <Toggle
          checked={value.weight_enabled}
          onChange={(v) => onChange({ weight_enabled: v })}
          label={value.weight_enabled ? "فعال" : "خاموش"}
        />
      </div>

      {value.weight_enabled && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">واحد وزن</label>
            <Select
              instanceId="weight-unit"
              options={WEIGHT_UNITS.map((u) => ({ value: u.value, label: u.label }))}
              value={
                WEIGHT_UNITS.find((u) => u.value === value.weight_unit)
                  ? { value: value.weight_unit!, label: WEIGHT_UNITS.find((u) => u.value === value.weight_unit)!.label }
                  : null
              }
              onChange={(opt) => opt && handleUnitChange(opt.value)}
              classNames={selectClassNames}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">مقدار</label>
            <input
              type="number"
              step="any"
              value={value.weight_value ?? ""}
              onChange={(e) => handleValueChange(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">
              معادل کیلوگرم (فقط‌خواندنی)
            </label>
            <input
              type="number"
              readOnly
              value={value.weight_kg ?? ""}
              className="block w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-400"
            />
          </div>
        </div>
      )}
      {touchedUnit && value.weight_kg == null && (
        <p className="text-xs text-amber-600">وزن وارد نشده است — مقدار را در فیلد «مقدار» بنویسید.</p>
      )}
    </div>
  );
}

function round(n: number) {
  return Math.round(n * 10000) / 10000;
}