"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import Select from "react-select";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { MediaItem } from "@/features/media/types";
import { ProductMediaFields } from "@/features/products/components/product-media-fields";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { selectClassNames } from "@/components/ui/react-select-styles";

interface BasicStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  categories: { value: number; label: string }[];
  bundleTags: { value: number; label: string }[];
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
}

export function BasicStep({
  formMethods,
  categories,
  bundleTags,
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
}: BasicStepProps) {
  const { register, control, setValue, watch } = formMethods;

  const singleSelect = (
    name: "category_id",
    instanceId: string,
    placeholder: string,
    options: { value: number; label: string }[]
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <Select
          instanceId={instanceId}
          isClearable
          placeholder={placeholder}
          noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
          options={options}
          value={options.find((o) => o.value === value) ?? null}
          onChange={(opt) => onChange(opt ? opt.value : null)}
          classNames={selectClassNames}
        />
      )}
    />
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام باندل"
          htmlFor="bundle-name"
          error={formMethods.formState.errors.name?.message}
        >
          <Input id="bundle-name" placeholder="مثلاً: پکیج چاپ بنر" {...register("name")} />
        </FormField>
        <FormField
          label="اسلاگ (نامک)"
          htmlFor="bundle-slug"
          error={formMethods.formState.errors.slug?.message}
          hint={<span className="text-xs text-zinc-500">خالی = خودکار</span>}
        >
          <Input id="bundle-slug" dir="ltr" placeholder="print-banner-pack" {...register("slug")} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="دسته‌بندی باندل" htmlFor="bundle-category">
          {singleSelect("category_id", "bundle-category", "انتخاب دسته‌بندی...", categories)}
        </FormField>
        <FormField label="برچسب‌ها" htmlFor="bundle-tags">
          <Controller
            control={control}
            name="bundle_tag_ids"
            render={({ field: { onChange, value } }) => (
              <Select
                instanceId="bundle-tags"
                isMulti
                placeholder="انتخاب برچسب‌ها..."
                noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
                options={bundleTags}
                value={bundleTags.filter((o) => (value ?? []).includes(o.value))}
                onChange={(sel) => onChange(sel ? sel.map((o) => o.value) : [])}
                classNames={selectClassNames}
              />
            )}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="نوع باندل" htmlFor="bundle-type">
          <div className="flex gap-2">
            {(
              [
                { value: "odm", label: "ODM" },
                { value: "oem", label: "OEM" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setValue("bundle_type", opt.value, { shouldDirty: true })}
                className={`w-full rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                  watch("bundle_type") === opt.value
                    ? "border-main-600 bg-main-50 text-main-700 dark:bg-main-950/30 dark:text-main-300"
                    : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-zinc-700 dark:text-gray-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </FormField>
        <FormField label="حداقل مقدار سفارش (MOQ)" htmlFor="bundle-moq">
          <Input
            id="bundle-moq"
            type="number"
            min={1}
            {...register("minimum_order_quantity", { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <ProductMediaFields
        featuredImageValue={featuredImageValue}
        galleryValues={galleryValues}
        onFeaturedSuccess={onFeaturedSuccess}
        onFeaturedRemove={onFeaturedRemove}
        onGalleryAdd={onGalleryAdd}
        onGalleryRemove={onGalleryRemove}
      />

      <FormField label="توضیحات سایت باندل" htmlFor="bundle-site-description">
        <Textarea
          id="bundle-site-description"
          rows={4}
          placeholder="توضیح مختصر برای نمایش در سایت"
          {...register("site_description")}
        />
      </FormField>

      <FormField label="توضیحات فروش" htmlFor="bundle-sale-description">
        <Textarea
          id="bundle-sale-description"
          rows={4}
          placeholder="توضیح فروش / مزیت‌ها"
          {...register("sale_description")}
        />
      </FormField>
    </div>
  );
}