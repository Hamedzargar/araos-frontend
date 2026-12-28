"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues } from "../../schemas/supplier.schema";
import { FormField } from "@/components/ui/form-field";
import { MultiSelect } from "@/components/ui/select";
import { useWorkAreas } from "@/features/reference-data/hooks/use-reference-data";
import { useSupplierCategories } from "../../hooks/use-suppliers";

interface GoodsStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
}

export function GoodsStep({ formMethods }: GoodsStepProps) {
  const { setValue, watch, formState: { errors } } = formMethods;

  const { data: workAreasData, isLoading: workAreasLoading } = useWorkAreas({ per_page: 1000 });
  const workAreaOptions = (workAreasData?.data ?? []).map((area) => ({
    value: area.id,
    label: area.name,
  }));
  const selectedAreaIds = watch("work_area_ids") ?? [];

  const { data: categoriesData, isLoading: categoriesLoading } = useSupplierCategories();
  const categoryOptions = (categoriesData ?? [])
    .filter((category) => category.is_active !== false)
    .map((category) => ({ value: category.id, label: category.name }));
  const selectedCategoryIds = watch("category_ids") ?? [];

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">دسته‌بندی و حوزه کاری</h3>
        <p className="mt-0.5 text-xs text-gray-500">
          دسته‌بندی‌ها و حوزه‌های کاری را از فهرست انتخاب کنید
        </p>
      </div>

      <FormField label="دسته‌بندی" error={errors.category_ids?.message}>
        <MultiSelect
          instanceId="supplier-categories"
          placeholder="انتخاب دسته‌بندی..."
          noOptionsMessage={categoriesLoading ? "در حال بارگذاری..." : "دسته‌بندی‌ای یافت نشد"}
          options={categoryOptions}
          value={categoryOptions.filter((o) => selectedCategoryIds.includes(o.value))}
          onChange={(opts) =>
            setValue("category_ids", opts.map((o) => o.value), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      </FormField>

      <FormField label="حوزه کاری" error={errors.work_area_ids?.message}>
        <MultiSelect
          instanceId="supplier-work-areas"
          placeholder="انتخاب حوزه کاری..."
          noOptionsMessage={workAreasLoading ? "در حال بارگذاری..." : "حوزه کاری‌ای یافت نشد"}
          options={workAreaOptions}
          value={workAreaOptions.filter((o) => selectedAreaIds.includes(o.value))}
          onChange={(opts) =>
            setValue("work_area_ids", opts.map((o) => o.value), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      </FormField>
    </div>
  );
}
