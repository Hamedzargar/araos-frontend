"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { toEnglishDigits } from "@/lib/utils";
import type { SaleMethodRateRow } from "../types";

interface SaleMethodRatesRepeaterProps {
  value: SaleMethodRateRow[];
  onChange: (value: SaleMethodRateRow[]) => void;
  disabled?: boolean;
}

function RateInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const [prevValue, setPrevValue] = useState(value);
  const [text, setText] = useState(String(value));

  if (value !== prevValue) {
    setPrevValue(value);
    const parsed = Number(text);
    if (!Number.isFinite(parsed) || parsed !== value) {
      setText(String(value));
    }
  }

  return (
    <Input
      type="text"
      inputMode="decimal"
      dir="ltr"
      disabled={disabled}
      placeholder="0.04"
      value={text}
      onChange={(e) => {
        const next = toEnglishDigits(e.target.value).replace(/[^0-9.]/g, "");
        setText(next);
        const parsed = Number(next);
        if (next.trim() !== "" && Number.isFinite(parsed)) onChange(parsed);
      }}
    />
  );
}

/** Structured editor for `pricing.sale_method_rates`. */
export function SaleMethodRatesRepeater({
  value,
  onChange,
  disabled = false,
}: SaleMethodRatesRepeaterProps) {
  const update = (index: number, patch: Partial<SaleMethodRateRow>) => {
    onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const add = () =>
    onChange([...value, { key: "", label: "", rate: 0 }]);

  const remove = (index: number) =>
    onChange(value.filter((_, i) => i !== index));

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-xs text-gray-400">
          روش فروشی ثبت نشده است.
        </p>
      ) : (
        value.map((row, index) => (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-gray-200 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField label="کلید">
                <Input
                  dir="ltr"
                  disabled={disabled}
                  placeholder="online"
                  value={row.key}
                  onChange={(e) => update(index, { key: e.target.value })}
                />
              </FormField>
              <FormField label="عنوان">
                <Input
                  disabled={disabled}
                  placeholder="اینترنتی"
                  value={row.label}
                  onChange={(e) => update(index, { label: e.target.value })}
                />
              </FormField>
              <FormField label="نرخ (۰ تا ۱)">
                <RateInput
                  value={row.rate}
                  disabled={disabled}
                  onChange={(rate) => update(index, { rate })}
                />
              </FormField>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => remove(index)}
                className="text-red-500 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
                حذف
              </Button>
            </div>
          </div>
        ))
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={add}
      >
        <Plus className="h-4 w-4" />
        افزودن روش فروش
      </Button>
    </div>
  );
}
