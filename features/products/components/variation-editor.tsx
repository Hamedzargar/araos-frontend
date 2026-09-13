"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import Select from "react-select";
import { X, ChevronDown, Plus, AlertCircle } from "lucide-react";
import { ProductFormValues, PRODUCT_COLOR_OPTIONS } from "../schemas/product.schema";
import { selectClassNames } from "@/components/ui/react-select-styles";

interface VariationEditorProps {
  formMethods: UseFormReturn<ProductFormValues>;
}

export function VariationEditor({ formMethods }: VariationEditorProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variations",
  });

  const colorOptions = PRODUCT_COLOR_OPTIONS.map((c) => ({
    value: c.value,
    label: c.label,
  }));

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
            const selectedColor = watch(`variations.${index}.color`);
            const selectedColorOption = colorOptions.find((c) => c.value === selectedColor);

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
                      options={colorOptions}
                      value={selectedColorOption ?? null}
                      onChange={(opt) =>
                        setValue(
                          `variations.${index}.color`,
                          opt?.value ?? "",
                          { shouldDirty: true }
                        )
                      }
                      classNames={{
                        ...selectClassNames,
                        control: () =>
                          "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-400 flex items-center justify-between cursor-pointer",
                        valueContainer: () => "flex-1 flex items-center",
                        indicatorSeparator: () => "hidden",
                        dropdownIndicator: () =>
                          "flex items-center justify-center p-1 text-gray-400",
                        menu: () =>
                          "absolute top-full right-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1 mt-1",
                        option: (props: any) => ({
                          ...props,
                          className: `${props.className} px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer ${props.isSelected ? "bg-gray-100" : ""}`,
                        }),
                      }}
                      placeholder="انتخاب کنید..."
                      styles={{
                        control: (base: any) => ({
                          ...base,
                          backgroundColor: "white",
                          borderColor: formMethods.formState.errors.variations?.[index]?.color ? "#ef4444" : "#e5e7eb",
                          borderRadius: "0.5rem",
                          padding: "0.5rem 0.75rem",
                          minHeight: "2.5rem",
                          boxShadow: "none",
                          "&:hover": { borderColor: formMethods.formState.errors.variations?.[index]?.color ? "#ef4444" : "#d1d5db" },
                        }),
                        menu: (base: any) => ({
                          ...base,
                          marginTop: "0.25rem",
                          borderRadius: "0.5rem",
                          borderColor: "#e5e7eb",
                          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                        }),
                        option: (base: any, state: any) => ({
                          ...base,
                          backgroundColor: state.isSelected ? "#f3f4f6" : state.isFocused ? "#f9fafb" : "white",
                          color: "#374151",
                          padding: "0.5rem 0.75rem",
                          "&:active": { backgroundColor: "#e5e7eb" },
                        }),
                        placeholder: (base: any) => ({
                          ...base,
                          color: "#9ca3af",
                        }),
                        singleValue: (base: any) => ({
                          ...base,
                          color: "#374151",
                        }),
                      }}
                    />
                    {formMethods.formState.errors.variations?.[index]?.color && (
                      <p className="text-xs text-red-500 mt-1">{formMethods.formState.errors.variations[index].color.message}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => append({ name: "", color: "" })}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن مدل جدید</span>
        </button>
      </div>
    </div>
  );
}