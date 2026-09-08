"use client";

import { UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "../../schemas/product.schema";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";

interface AdditionalInfoStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
}

export function AdditionalInfoStep({ formMethods }: AdditionalInfoStepProps) {
  const { register, setValue, watch } = formMethods;

  const toggleRow = (
    key: "has_expiration" | "needs_serial" | "can_be_branded",
    label: string,
    hint?: string
  ) => (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 dark:border-zinc-800">
      <div>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      </div>
      <Toggle
        checked={watch(key)}
        onChange={(v) => setValue(key, v, { shouldDirty: true })}
        label={watch(key) ? "بله" : "خیر"}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <FormField
        label="اطلاعات انبارداری (اختیاری)"
        htmlFor="product-storage-info"
      >
        <Textarea
          id="product-storage-info"
          rows={4}
          placeholder="شرایط نگهداری، انبارداری و ..."
          {...register("storage_info")}
        />
      </FormField>

      <div className="space-y-3">
        {toggleRow("has_expiration", "دارای انقضا؟", "برای کالاهای تاریخ‌دار مانند خوراکی")}
        {toggleRow("needs_serial", "نیاز به شماره سریال؟", "ردیابی سریال در موجودی")}
      </div>

      <div className="space-y-3">
        {toggleRow(
          "can_be_branded",
          "قابل برندینگ؟",
          "افزودن سفارشی‌سازی (customization) برای این محصول فقط هنگام ساخت باندل انجام می‌شود"
        )}
      </div>
    </div>
  );
}