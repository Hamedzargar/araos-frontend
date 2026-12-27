"use client";

import { useEffect } from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { MediaItem } from "@/features/media/types";
import { ProductMediaFields } from "@/features/products/components/product-media-fields";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MultiSelect, Select as UiSelect } from "@/components/ui/select";
import { treeOptionLabel } from "@/lib/tree-options";
import { toEnglishDigits } from "@/lib/utils";

interface BasicStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  categories: { value: number; label: string; depth?: number }[];
  bundleTags: { value: number; label: string }[];
  // sady: گزینه‌های نشان‌ها برای انتخاب چندگانه مثل برچسب‌ها
  bundleBadges: { value: number; label: string }[];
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
  bundleBadges,
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
}: BasicStepProps) {
  const { register, control, setValue, watch } = formMethods;

  // سطح ۱ — سفارش پایه always equals حداقل مقدار سفارش (MOQ).
  const moqValue = watch("minimum_order_quantity");
  useEffect(() => {
    setValue("moq.level_one", moqValue, { shouldDirty: true, shouldValidate: true });
  }, [moqValue, setValue]);

  const singleSelect = (
    name: "bundle_category_id",
    instanceId: string,
    placeholder: string,
    options: { value: number; label: string; depth?: number }[]
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <UiSelect
          instanceId={instanceId}
          isClearable
          placeholder={placeholder}
          options={options}
          value={options.find((o) => o.value === value) ?? null}
          onChange={(opt) => onChange(opt ? opt.value : 0)}
          formatOptionLabel={(opt) => treeOptionLabel(opt)}
        />
      )}
    />
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام محصول *"
          htmlFor="bundle-name"
          error={formMethods.formState.errors.name?.message}
        >
          <Input id="bundle-name" placeholder="مثلاً: محصول چاپ بنر" {...register("name")} />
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

      <FormField
        label="کد سپیدار"
        htmlFor="bundle-sepidar-code"
        error={formMethods.formState.errors.bundle_sepidar_code?.message}
      >
        <Input
          id="bundle-sepidar-code"
          dir="ltr"
          placeholder="مثال: BND-0001"
          {...register("bundle_sepidar_code")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="دسته‌بندی محصول *"
          htmlFor="bundle-category"
          error={formMethods.formState.errors.bundle_category_id?.message}
        >
          {singleSelect("bundle_category_id", "bundle-category", "انتخاب دسته‌بندی...", categories)}
        </FormField>
        <FormField
          label="برچسب‌ها *"
          htmlFor="bundle-tags"
          error={formMethods.formState.errors.bundle_tag_ids?.message}
        >
          <Controller
            control={control}
            name="bundle_tag_ids"
            render={({ field: { onChange, value } }) => (
              // sady: انتخاب چندگانه با MultiSelect (منو بعد از انتخاب بسته نمی‌شود)
              <MultiSelect
                instanceId="bundle-tags"
                placeholder="انتخاب برچسب‌ها..."
                noOptionsMessage="نتیجه‌ای یافت نشد"
                options={bundleTags}
                value={bundleTags.filter((o) => (value ?? []).includes(o.value))}
                onChange={(sel) => onChange(sel.map((o) => o.value))}
              />
            )}
          />
        </FormField>
      </div>

      {/* sady: انتخاب نشان‌ها مثل برچسب‌ها */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="نشان‌ها" htmlFor="bundle-badges">
          <Controller
            control={control}
            name="bundle_badge_ids"
            render={({ field: { onChange, value } }) => (
              // sady: انتخاب چندگانه نشان‌ها با MultiSelect
              <MultiSelect
                instanceId="bundle-badges"
                placeholder="انتخاب نشان‌ها..."
                noOptionsMessage="نتیجه‌ای یافت نشد"
                options={bundleBadges}
                value={bundleBadges.filter((o) => (value ?? []).includes(o.value))}
                onChange={(sel) => onChange(sel.map((o) => o.value))}
              />
            )}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="نوع محصول" htmlFor="bundle-type">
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
                    ? "border-main-600 bg-main-50 text-main-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </FormField>
        <FormField
          label="حداقل مقدار سفارش (MOQ) *"
          htmlFor="bundle-moq"
          error={formMethods.formState.errors.minimum_order_quantity?.message}
        >
          {/* sady: حداقل مقدار سفارش فقط عدد؛ پشتیبانی از ارقام فارسی */}
          <Controller
            control={formMethods.control}
            name="minimum_order_quantity"
            render={({ field }) => (
              <Input
                id="bundle-moq"
                type="text"
                inputMode="numeric"
                title="فقط عدد"
                dir="ltr"
                value={
                  field.value != null && !Number.isNaN(field.value)
                    ? String(field.value)
                    : ""
                }
                onChange={(e) => {
                  const digits = toEnglishDigits(e.target.value).replace(
                    /\D/g,
                    ""
                  );
                  field.onChange(digits === "" ? undefined : Number(digits));
                }}
                onBlur={field.onBlur}
              />
            )}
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
        featuredRequired
      />
      {formMethods.formState.errors.featured_media_id && (
        <p className="text-sm text-red-600">{formMethods.formState.errors.featured_media_id.message}</p>
      )}

      <FormField
        label="توضیحات سایت محصول *"
        htmlFor="bundle-site-description"
        error={formMethods.formState.errors.site_description?.message}
      >
        <Textarea
          id="bundle-site-description"
          rows={4}
          placeholder="توضیح مختصر برای نمایش در سایت"
          {...register("site_description")}
        />
      </FormField>

      <FormField
        label="توضیحات فروش *"
        htmlFor="bundle-sale-description"
        error={formMethods.formState.errors.sale_description?.message}
      >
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