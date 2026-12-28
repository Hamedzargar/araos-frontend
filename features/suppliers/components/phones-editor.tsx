"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import { SUPPLIER_PHONE_TYPE_OPTIONS } from "../schemas/supplier.schema";
import type { SupplierPhone, SupplierPhoneType } from "../types/supplier.types";

const PHONE_TYPE_OPTIONS = SUPPLIER_PHONE_TYPE_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

function emptyPhone(isDefault: boolean): SupplierPhone {
  return {
    type: "phone",
    number: "",
    extension: null,
    label: null,
    is_default: isDefault,
  };
}

interface PhonesEditorProps {
  value: SupplierPhone[];
  onChange: (value: SupplierPhone[]) => void;
  disabled?: boolean;
  error?: string;
  /** Hide the add/remove controls (used for single-row modals). */
  single?: boolean;
}

/** Controlled editor for the supplier phone rows (creation + profile). */
export function PhonesEditor({
  value,
  onChange,
  disabled = false,
  error,
  single = false,
}: PhonesEditorProps) {
  const update = (index: number, patch: Partial<SupplierPhone>) => {
    onChange(value.map((phone, i) => (i === index ? { ...phone, ...patch } : phone)));
  };

  const setDefault = (index: number) => {
    onChange(
      value.map((phone, i) => ({ ...phone, is_default: i === index }))
    );
  };

  const add = () => {
    const hasDefault = value.some((phone) => phone.is_default);
    onChange([...value, emptyPhone(!hasDefault)]);
  };

  const remove = (index: number) => {
    const next = value.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((phone) => phone.is_default)) {
      next[0] = { ...next[0], is_default: true };
    }
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-xs text-gray-400">
          شماره‌ای ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {value.map((phone, index) => (
            <div
              key={phone.id ?? `phone-${index}`}
              className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-2">
                <FormField label="نوع">
                  <Select
                    instanceId={`supplier-phone-type-${index}`}
                    isDisabled={disabled}
                    options={PHONE_TYPE_OPTIONS}
                    value={
                      PHONE_TYPE_OPTIONS.find((o) => o.value === phone.type) ??
                      null
                    }
                    onChange={(option) =>
                      update(index, {
                        type: (option?.value as SupplierPhoneType) ?? "phone",
                      })
                    }
                  />
                </FormField>
              </div>
              <div className="sm:col-span-4">
                <FormField label="شماره">
                  {/* sady: شماره تلفن فقط رقم؛ ارقام فارسی/عربی به لاتین تبدیل می‌شوند */}
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.landline}
                    disabled={disabled}
                    placeholder="۰۹... یا ۰۲۱..."
                    value={phone.number}
                    onChange={(e) =>
                      update(index, {
                        number: onlyDigits(
                          e.target.value,
                          phone.type === "phone"
                            ? FIELD_LIMITS.mobile
                            : FIELD_LIMITS.landline
                        ),
                      })
                    }
                  />
                </FormField>
              </div>
              {phone.type === "fixed" && (
                <div className="sm:col-span-2">
                  <FormField label="داخلی">
                    {/* sady: داخلی هم فقط رقم */}
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      disabled={disabled}
                      placeholder="۱۰۱"
                      value={phone.extension ?? ""}
                      onChange={(e) =>
                        update(index, {
                          extension: onlyDigits(
                            e.target.value,
                            FIELD_LIMITS.extension
                          ),
                        })
                      }
                    />
                  </FormField>
                </div>
              )}
              <div className={cn(phone.type === "fixed" ? "sm:col-span-2" : "sm:col-span-4")}>
                <FormField label="برچسب">
                  <Input
                    disabled={disabled}
                    placeholder="مثلاً: فروش / مدیر"
                    value={phone.label ?? ""}
                    onChange={(e) => update(index, { label: e.target.value })}
                  />
                </FormField>
              </div>
              <div className="flex items-end justify-between gap-2 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-gray-600">
                  <input
                    type="radio"
                    name="supplier-default-phone"
                    className="h-4 w-4 accent-main-600"
                    checked={phone.is_default}
                    disabled={disabled}
                    onChange={() => setDefault(index)}
                  />
                  پیش‌فرض
                </label>
                {!single && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => remove(index)}
                    aria-label="حذف شماره"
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
          افزودن شماره
        </Button>
      )}
    </div>
  );
}
