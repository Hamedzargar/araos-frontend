"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "../../schemas/product.schema";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";

interface AdditionalInfoStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
}

export function AdditionalInfoStep({ formMethods }: AdditionalInfoStepProps) {
  const { control, register, setValue, watch } = formMethods;
  const hasExpiration = watch("has_expiration");

  const toggleRow = (
    key: "has_expiration" | "needs_serial" | "can_be_branded",
    label: string,
    hint?: string
  ) => (
    <div className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
      </div>
      <Toggle
        checked={watch(key)}
        onChange={(v) => {
          setValue(key, v, { shouldDirty: true });
          if (key === "has_expiration" && !v) {
            setValue("expiration_date", "", { shouldDirty: true });
          }
        }}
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
        {hasExpiration && (
          <FormField
            label="تاریخ انقضا *"
            htmlFor="product-expiration-date"
            error={formMethods.formState.errors.expiration_date?.message}
          >
            <Controller
              control={control}
              name="expiration_date"
              render={({ field }) => (
                <DateField
                  id="product-expiration-date"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="مثال: ۱۴۰۵/۰۲/۱۲"
                />
              )}
            />
          </FormField>
        )}
        {toggleRow("needs_serial", "نیاز به شماره سریال؟", "ردیابی سریال در موجودی")}
      </div>

      <div className="space-y-3">
        {toggleRow(
          "can_be_branded",
          "قابل برندینگ؟",
          "افزودن سفارشی‌سازی (customization) برای این کالا فقط هنگام ساخت محصول انجام می‌شود"
        )}
      </div>
    </div>
  );
}