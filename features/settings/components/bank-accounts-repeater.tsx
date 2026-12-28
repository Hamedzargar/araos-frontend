"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { BankAccountRow } from "../types";
import { onlyDigits } from "@/lib/utils";

interface BankAccountsRepeaterProps {
  value: BankAccountRow[];
  onChange: (value: BankAccountRow[]) => void;
  disabled?: boolean;
}

/** Structured editor for `bank_accounts.accounts`. */
export function BankAccountsRepeater({
  value,
  onChange,
  disabled = false,
}: BankAccountsRepeaterProps) {
  const update = (index: number, patch: Partial<BankAccountRow>) => {
    onChange(value.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const add = () =>
    onChange([...value, { id: "", bank: "", title: "", number: "" }]);

  const remove = (index: number) =>
    onChange(value.filter((_, i) => i !== index));

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-xs text-gray-400">
          حسابی ثبت نشده است.
        </p>
      ) : (
        value.map((row, index) => (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-gray-200 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <FormField label="شناسه">
                <Input
                  dir="ltr"
                  disabled={disabled}
                  placeholder="mellat-ara"
                  value={row.id}
                  onChange={(e) => update(index, { id: e.target.value })}
                />
              </FormField>
              <FormField label="بانک">
                <Input
                  disabled={disabled}
                  placeholder="بانک ملت"
                  value={row.bank}
                  onChange={(e) => update(index, { bank: e.target.value })}
                />
              </FormField>
              <FormField label="عنوان حساب">
                <Input
                  disabled={disabled}
                  placeholder="حساب شرکت"
                  value={row.title}
                  onChange={(e) => update(index, { title: e.target.value })}
                />
              </FormField>
              <FormField label="شماره حساب">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={16}
                  disabled={disabled}
                  value={row.number}
                  onChange={(e) =>
                    update(index, { number: onlyDigits(e.target.value, 16) })
                  }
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
        افزودن حساب
      </Button>
    </div>
  );
}
