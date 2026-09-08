"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import Select from "react-select";
import { Plus, Trash2 } from "lucide-react";
import { ProductFormValues } from "../schemas/product.schema";
import { ProductCategorySelectOption } from "../types/product.types";

interface ProductSuppliersProps {
  formMethods: UseFormReturn<ProductFormValues>;
  suppliers: ProductCategorySelectOption[];
}

export function ProductSuppliers({ formMethods, suppliers }: ProductSuppliersProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "suppliers",
  });

  const handleAdd = () => {
    append({
      id: 0,
      is_primary: fields.length === 0,
      inquiries_enabled: true,
      supplier_sku: "",
    });
  };

  const handlePrimaryChange = (index: number) => {
    fields.forEach((_, i) => {
      setValue(`suppliers.${i}.is_primary`, i === index, {
        shouldDirty: true,
      });
    });
  };

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">تأمین‌کنندگان</h2>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            دقیقاً یک تأمین‌کننده باید اصلی (primary) باشد.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
        >
          <Plus className="h-3.5 w-3.5" />
          افزودن تأمین‌کننده
        </button>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-md border border-dashed border-gray-300 p-6 text-center text-xs text-gray-500 dark:border-zinc-700 dark:text-gray-400">
          هیچ تأمین‌کننده‌ای ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => {
            const selectedId = watch(`suppliers.${index}.id`);
            return (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-3 rounded-md border border-gray-100 p-3 sm:grid-cols-12 dark:border-zinc-700/60"
              >
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">تأمین‌کننده</label>
                  <Select
                    instanceId={`supplier-select-${index}`}
                    placeholder="انتخاب..."
                    noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
                    options={suppliers}
                    value={suppliers.find((s) => s.value === selectedId) ?? null}
                    onChange={(opt) =>
                      setValue(`suppliers.${index}.id`, opt ? opt.value : 0, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    classNames={{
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
                    }}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">SKU تأمین‌کننده</label>
                  <input
                    {...register(`suppliers.${index}.supplier_sku`)}
                    dir="ltr"
                    placeholder="اختیاری"
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  />
                </div>

                <div className="flex items-end gap-4 sm:col-span-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-700 dark:text-gray-200">
                    <input
                      type="radio"
                      name="primary-supplier"
                      checked={watch(`suppliers.${index}.is_primary`)}
                      onChange={() => handlePrimaryChange(index)}
                      className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    تأمین‌کننده اصلی
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-700 dark:text-gray-200">
                    <input
                      type="checkbox"
                      {...register(`suppliers.${index}.inquiries_enabled`)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    استعلام فعال
                  </label>
                </div>

                <div className="flex items-end justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="حذف تأمین‌کننده"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}