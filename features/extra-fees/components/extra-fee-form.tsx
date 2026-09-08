"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Select from "react-select";
import { extraFeeFormSchema, ExtraFeeFormValues } from "../schemas/extra-fee.schema";
import type { ExtraFee } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface ExtraFeeFormProps {
  initialData?: ExtraFee | null;
  onSubmit: (values: ExtraFeeFormValues) => void;
  isLoading?: boolean;
}

const typeOptions = [
  { value: "flat", label: "مبلغ ثابت" },
  { value: "percentage", label: "درصدی" },
];

const visibilityOptions = [
  { value: "public", label: "عمومی" },
  { value: "private", label: "خصوصی" },
];

export function ExtraFeeForm({
  initialData,
  onSubmit,
  isLoading = false,
}: ExtraFeeFormProps) {
  const form = useForm<ExtraFeeFormValues>({
    resolver: zodResolver(extraFeeFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      type: initialData?.type ?? "flat",
      value: initialData ? Number(initialData.value) : 0,
      is_active: initialData?.is_active ?? true,
      visibility: initialData?.visibility ?? "public",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name ?? "",
        type: initialData.type,
        value: Number(initialData.value),
        is_active: initialData.is_active,
        visibility: initialData.visibility,
      });
    }
  }, [initialData, form]);

  const type = form.watch("type");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-xl space-y-4" noValidate>
      <FormField
        label="نام هزینه"
        htmlFor="extra-fee-name"
        error={form.formState.errors.name?.message}
      >
        <Input
          id="extra-fee-name"
          placeholder="مثلاً: هزینه بسته‌بندی"
          {...form.register("name")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField label="نوع هزینه" htmlFor="extra-fee-type">
          <Select
            instanceId="extra-fee-type"
            options={typeOptions}
            value={typeOptions.find((o) => o.value === type)}
            onChange={(opt) => form.setValue("type", (opt?.value ?? "flat") as "flat" | "percentage")}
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
              singleValue: () => "dark:!text-white",
            }}
          />
        </FormField>

        <FormField
          label={type === "flat" ? "مبلغ" : "درصد"}
          htmlFor="extra-fee-value"
          error={form.formState.errors.value?.message}
        >
          <Input
            id="extra-fee-value"
            type="number"
            step="0.01"
            dir="ltr"
            {...form.register("value", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="نمایش" htmlFor="extra-fee-visibility">
          <Select
            instanceId="extra-fee-visibility"
            options={visibilityOptions}
            value={visibilityOptions.find((o) => o.value === form.watch("visibility"))}
            onChange={(opt) =>
              form.setValue("visibility", (opt?.value ?? "public") as "public" | "private")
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
              singleValue: () => "dark:!text-white",
            }}
          />
        </FormField>
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input
          type="checkbox"
          {...form.register("is_active")}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        فعال
      </label>

      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره‌سازی..." : initialData ? "بروزرسانی" : "ایجاد"}
      </Button>
    </form>
  );
}