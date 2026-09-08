"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { ProductFormValues, PRODUCT_COLOR_OPTIONS } from "../schemas/product.schema";

interface VariationEditorProps {
  formMethods: UseFormReturn<ProductFormValues>;
}

/**
 * Variations are required for every product. The first variation is always
 * required (no delete button); subsequent rows are optional and removable.
 */
export function VariationEditor({ formMethods }: VariationEditorProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "variations",
  });

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">واریانت‌ها</h3>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          واریانت‌ها محصولاتی با parent_id هستند (نام + رنگ) — حداقل یک واریانت الزامی است
        </p>
      </div>

      <div className="space-y-3">
        {fields.map((field, index) => {
          const isFirst = index === 0;
          return (
            <div
              key={field.id}
              className="grid grid-cols-1 gap-3 rounded-md border border-gray-100 p-3 sm:grid-cols-12 dark:border-zinc-700/60"
            >
              <div className="sm:col-span-5">
                <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">نام واریانت</label>
                <input
                  {...register(`variations.${index}.name`)}
                  placeholder="مثلاً: سایز بزرگ"
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />
              </div>
              <div className="sm:col-span-6">
                <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">رنگ</label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRODUCT_COLOR_OPTIONS.map((c) => {
                    const selected = watch(`variations.${index}.color`) === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        title={c.label}
                        onClick={() =>
                          setValue(`variations.${index}.color`, c.value, { shouldDirty: true })
                        }
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          selected
                            ? "border-main-600 ring-2 ring-main-300"
                            : "border-gray-300 hover:border-gray-400 dark:border-zinc-600"
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="flex items-end justify-end gap-2 sm:col-span-1">
                {isFirst ? (
                  <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    الزامی
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="حذف واریانت"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => append({ name: "", color: "" })}
          className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          افزودن واریانت
        </button>
      </div>
    </div>
  );
}