"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Select from "react-select";
import {
  bundleCategoryFormSchema,
  BundleCategoryFormValues,
} from "../schemas/bundle-category.schema";
import type { BundleCategory } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { selectClassNames } from "@/components/ui/react-select-styles";

interface BundleCategoryFormProps {
  initialData?: BundleCategory | null;
  parentOptions?: { value: number; label: string }[];
  onSubmit: (values: BundleCategoryFormValues) => void;
  isLoading?: boolean;
}

export function BundleCategoryForm({
  initialData,
  parentOptions = [],
  onSubmit,
  isLoading = false,
}: BundleCategoryFormProps) {
  const form = useForm<BundleCategoryFormValues>({
    resolver: zodResolver(bundleCategoryFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      slug: initialData?.slug ?? "",
      parent_id: initialData?.parent_id ?? null,
    },
  });

  // Re-sync when the detail query resolves on the edit page.
  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name ?? "",
        slug: initialData.slug ?? "",
        parent_id: initialData.parent_id ?? null,
      });
    }
  }, [initialData, form]);

  const availableParents =
    initialData?.id != null
      ? parentOptions.filter((o) => o.value !== initialData.id)
      : parentOptions;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="max-w-xl space-y-4"
      noValidate
    >
      <FormField
        label="نام دسته‌بندی"
        htmlFor="category-name"
        error={form.formState.errors.name?.message}
      >
        <Input
          id="category-name"
          placeholder="مثال: بسته‌های چاپی"
          {...form.register("name")}
        />
      </FormField>

      <FormField
        label="اسلاگ (نامک)"
        htmlFor="category-slug"
        error={form.formState.errors.slug?.message}
        hint={
          <span className="text-xs text-zinc-500">
            در صورت خالی بودن، خودکار ساخته می‌شود
          </span>
        }
      >
        <Input
          id="category-slug"
          dir="ltr"
          placeholder="print-packs"
          {...form.register("slug")}
        />
      </FormField>

      <FormField
        label="دسته‌بندی والد"
        htmlFor="category-parent"
        hint={
          <span className="text-xs text-zinc-500">
            در صورت خالی بودن، دسته‌بندی ریشه است
          </span>
        }
      >
        <Controller
          control={form.control}
          name="parent_id"
          render={({ field: { onChange, value } }) => (
            <Select
              instanceId="category-parent-select"
              isClearable
              placeholder="انتخاب دسته‌بندی والد..."
              noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
              options={availableParents}
              value={availableParents.find((o) => o.value === value) ?? null}
              onChange={(opt) => onChange(opt ? opt.value : null)}
              classNames={selectClassNames}
            />
          )}
        />
      </FormField>

      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "در حال ذخیره‌سازی..." : initialData ? "بروزرسانی" : "ایجاد"}
      </Button>
    </form>
  );
}