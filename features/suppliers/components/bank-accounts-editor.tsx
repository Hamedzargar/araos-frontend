"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { SupplierBankAccount } from "../types/supplier.types";
import { normalizeSheba, onlyDigits, shebaDigits } from "@/lib/utils";

function emptyBankAccount(isDefault: boolean): SupplierBankAccount {
  return {
    bank_name: "",
    account_holder: "",
    account_number: "",
    card_number: "",
    sheba_number: "",
    is_default: isDefault,
  };
}

interface BankAccountsEditorProps {
  value: SupplierBankAccount[];
  onChange: (value: SupplierBankAccount[]) => void;
  disabled?: boolean;
  error?: string;
  /** Hide the add/remove controls (used for single-row modals). */
  single?: boolean;
}

/** Controlled editor for the supplier bank-account rows (creation + profile). */
export function BankAccountsEditor({
  value,
  onChange,
  disabled = false,
  error,
  single = false,
}: BankAccountsEditorProps) {
  const update = (index: number, patch: Partial<SupplierBankAccount>) => {
    onChange(
      value.map((account, i) => (i === index ? { ...account, ...patch } : account))
    );
  };

  const setDefault = (index: number) => {
    onChange(
      value.map((account, i) => ({ ...account, is_default: i === index }))
    );
  };

  const add = () => {
    const hasDefault = value.some((account) => account.is_default);
    onChange([...value, emptyBankAccount(!hasDefault)]);
  };

  const remove = (index: number) => {
    const next = value.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((account) => account.is_default)) {
      next[0] = { ...next[0], is_default: true };
    }
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-xs text-gray-400">
          حساب بانکی ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {value.map((account, index) => (
            <div
              key={account.id ?? `bank-${index}`}
              className="space-y-3 rounded-lg border border-gray-200 p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="نام بانک">
                  <Input
                    disabled={disabled}
                    placeholder="مثلاً: بانک ملت"
                    value={account.bank_name}
                    onChange={(e) =>
                      update(index, { bank_name: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="نام صاحب حساب">
                  <Input
                    disabled={disabled}
                    placeholder="مطابق حساب بانکی"
                    value={account.account_holder}
                    onChange={(e) =>
                      update(index, { account_holder: e.target.value })
                    }
                  />
                </FormField>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FormField label="شماره حساب">
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={16}
                    disabled={disabled}
                    placeholder="تا ۱۶ رقم"
                    value={account.account_number}
                    onChange={(e) =>
                      update(index, {
                        account_number: onlyDigits(e.target.value, 16),
                      })
                    }
                  />
                </FormField>
                <FormField label="شماره کارت">
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={16}
                    disabled={disabled}
                    placeholder="۱۶ رقم"
                    value={account.card_number}
                    onChange={(e) =>
                      update(index, {
                        card_number: onlyDigits(e.target.value, 16),
                      })
                    }
                  />
                </FormField>
                <FormField label="شماره شبا">
                  {/* sady: پیشوند IR ثابت و غیرقابل تایپ؛ فقط ۲۴ رقم وارد می‌شود */}
                  <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 bg-white focus-within:border-main-500" dir="ltr">
                    <span className="select-none border-r border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-600">
                      IR
                    </span>
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={24}
                      disabled={disabled}
                      placeholder="۲۴ رقم"
                      className="border-0 shadow-none focus:ring-0"
                      value={shebaDigits(account.sheba_number)}
                      onChange={(e) =>
                        update(index, {
                          sheba_number: normalizeSheba(e.target.value),
                        })
                      }
                    />
                  </div>
                </FormField>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-gray-600">
                  <input
                    type="radio"
                    name="supplier-default-bank-account"
                    className="h-4 w-4 accent-main-600"
                    checked={account.is_default}
                    disabled={disabled}
                    onChange={() => setDefault(index)}
                  />
                  حساب پیش‌فرض
                </label>
                {!single && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => remove(index)}
                    aria-label="حذف حساب"
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}

      {!single && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={add}
        >
          <Plus className="h-4 w-4" />
          افزودن حساب بانکی
        </Button>
      )}
    </div>
  );
}
