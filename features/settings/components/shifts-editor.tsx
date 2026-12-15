"use client";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { ShiftRow, ShiftsValue } from "../types";

const SHIFT_KEYS = ["1", "2", "3"] as const;

const EMPTY_SHIFT: ShiftRow = {
  label: "",
  start: "",
  end: "",
  minutes: 0,
};

interface ShiftsEditorProps {
  value: ShiftsValue;
  onChange: (value: ShiftsValue) => void;
  disabled?: boolean;
}

/** Structured editor for `production.shifts` (keys 1/2/3). */
export function ShiftsEditor({
  value,
  onChange,
  disabled = false,
}: ShiftsEditorProps) {
  const update = (key: string, patch: Partial<ShiftRow>) => {
    const current = value[key] ?? EMPTY_SHIFT;
    onChange({ ...value, [key]: { ...current, ...patch } });
  };

  return (
    <div className="space-y-3">
      {SHIFT_KEYS.map((key) => {
        const shift = value[key] ?? EMPTY_SHIFT;
        return (
          <div
            key={key}
            className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <FormField label={`شیفت ${key} - برچسب`}>
              <Input
                disabled={disabled}
                value={shift.label}
                onChange={(e) => update(key, { label: e.target.value })}
              />
            </FormField>
            <FormField label="شروع">
              <Input
                dir="ltr"
                disabled={disabled}
                placeholder="08:00"
                value={shift.start}
                onChange={(e) => update(key, { start: e.target.value })}
              />
            </FormField>
            <FormField label="پایان">
              <Input
                dir="ltr"
                disabled={disabled}
                placeholder="16:00"
                value={shift.end}
                onChange={(e) => update(key, { end: e.target.value })}
              />
            </FormField>
            <FormField label="مدت (دقیقه)">
              <Input
                type="number"
                dir="ltr"
                disabled={disabled}
                value={shift.minutes}
                onChange={(e) =>
                  update(key, { minutes: Number(e.target.value) || 0 })
                }
              />
            </FormField>
          </div>
        );
      })}
    </div>
  );
}
