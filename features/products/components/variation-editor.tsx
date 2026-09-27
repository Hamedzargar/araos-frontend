"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { X, Plus, AlertCircle } from "lucide-react";
import { ProductFormValues } from "../schemas/product.schema";
import type { ColorSelectOption } from "@/features/colors/types";
import { Select } from "@/components/ui/select";

interface VariationEditorProps {
  formMethods: UseFormReturn<ProductFormValues>;
  colors: ColorSelectOption[];
}

export function VariationEditor({ formMethods, colors }: VariationEditorProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variations",
  });

  return (
    <div className="w-full bg-off-50 p-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-6">
        {/* Section label */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">مدل‌های محصول</h2>
          <p className="text-xs text-gray-500">حداقل یک مدل الزامی است</p>
        </div>

        {/* Array-level error (e.g., "at least 1 variation required") */}
        {formMethods.formState.errors.variations && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {formMethods.formState.errors.variations.message}
          </p>
        )}

        <div className="space-y-4">
          {fields.map((field, index) => {
            const isFirst = index === 0;
            const variationNumber = index + 1;
            const selectedColorId = watch(`variations.${index}.color_id`);
            const selectedColorOption =
              colors.find((c) => c.value === selectedColorId) ?? null;

            return (
              <div
                key={field.id}
                className="border border-gray-200 rounded-xl p-4 relative"
              >
                <div className="flex items-center justify-between mb-4">
                  {!isFirst && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      aria-label="حذف مدل"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                  <h3 className="text-sm font-bold text-gray-800">مدل {variationNumber}</h3>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-xs text-gray-600 font-medium">نام مدل *</label>
                    <input
                      {...register(`variations.${index}.name`)}
                      placeholder="مثال: پسته اکبری شاهی"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-main-500 focus:ring-1 focus:ring-main-500"
                    />
                    {formMethods.formState.errors.variations?.[index]?.name && (
                      <p className="text-xs text-red-500 mt-1">{formMethods.formState.errors.variations[index].name.message}</p>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col gap-1.5 relative">
                    <label className="text-xs text-gray-600 font-medium">رنگ *</label>
                    <Select
                      instanceId={`variation-color-${index}`}
                      options={colors}
                      value={selectedColorOption}
                      onChange={(opt) =>
                        setValue(
                          `variations.${index}.color_id`,
                          opt?.value ?? 0,
                          { shouldDirty: true, shouldValidate: true }
                        )
                      }
                      placeholder="انتخاب کنید..."
                      formatOptionLabel={(option) => (
                        <span className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-gray-200"
                            style={{ backgroundColor: option.hex }}
                          />
                          {option.label}
                        </span>
                      )}
                    />
                    {formMethods.formState.errors.variations?.[index]?.color_id && (
                      <p className="text-xs text-red-500 mt-1">{formMethods.formState.errors.variations[index].color_id.message}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => append({ name: "", color_id: 0 })}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن مدل جدید</span>
        </button>
      </div>
    </div>
  );
}