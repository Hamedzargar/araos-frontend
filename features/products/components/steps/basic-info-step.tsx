"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "../../schemas/product.schema";
import { MediaItem } from "../../types/product.types";
import { ProductCategorySelectOption } from "../../types/product.types";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { Select } from "@/components/ui/select";
import { VariationEditor } from "../variation-editor";
import { ProductSuppliers } from "../product-suppliers";
import { ProductMediaFields } from "../product-media-fields";

interface BasicInfoStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
  isPrinted: boolean;
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  suppliers: ProductCategorySelectOption[];
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
}

export function BasicInfoStep({
  formMethods,
  isPrinted,
  categories,
  brands,
  suppliers,
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
}: BasicInfoStepProps) {
  const { register, control, setValue, watch } = formMethods;

  const singleSelect = (
    name: "category_id" | "brand_id",
    instanceId: string,
    placeholder: string,
    options: ProductCategorySelectOption[]
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <Select
          instanceId={instanceId}
          isClearable
          placeholder={placeholder}
          options={options}
          value={options.find((o) => o.value === value) ?? null}
          onChange={(opt) => onChange(opt ? opt.value : null)}
        />
      )}
    />
  );

  return (
    <div className="space-y-6">
      {/* Name + slug */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="نام محصول *"
          htmlFor="product-name"
          error={formMethods.formState.errors.name?.message}
        >
          <Input id="product-name" placeholder="نام کامل محصول" {...register("name")} />
        </FormField>
        <FormField
          label="اسلاگ (نامک)"
          htmlFor="product-slug"
          error={formMethods.formState.errors.slug?.message}
          hint={<span className="text-xs text-zinc-500">خالی = خودکار</span>}
        >
          <Input id="product-slug" dir="ltr" placeholder="product-slug" {...register("slug")} />
        </FormField>
      </div>

      {/* Variations (both types) */}
      <VariationEditor formMethods={formMethods} />

      {/* Category + Brand (brand is general-only) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="دسته‌بندی *"
          htmlFor="product-category"
          error={formMethods.formState.errors.category_id?.message}
        >
          {singleSelect("category_id", "product-category", "انتخاب دسته‌بندی...", categories)}
        </FormField>
        {!isPrinted && (
          <FormField
            label="برند"
            htmlFor="product-brand"
            error={formMethods.formState.errors.brand_id?.message}
          >
            {singleSelect("brand_id", "product-brand", "انتخاب برند...", brands)}
          </FormField>
        )}
      </div>

      {/* Suppliers toggle + rows */}
      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">تأمین‌کنندگان</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              یکی را به‌عنوان اصلی (default) انتخاب کنید
            </p>
          </div>
          <Toggle
            checked={watch("suppliers_enabled")}
            onChange={(v) => setValue("suppliers_enabled", v, { shouldDirty: true })}
            label={watch("suppliers_enabled") ? "فعال" : "خاموش"}
          />
        </div>
        {watch("suppliers_enabled") && <ProductSuppliers formMethods={formMethods} suppliers={suppliers} />}
      </div>

      {/* Media */}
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

      {/* Description */}
      <FormField label="توضیحات محصول" htmlFor="product-short-description">
        <Textarea
          id="product-short-description"
          rows={4}
          placeholder="توضیح مختصر محصول"
          {...register("short_description")}
        />
      </FormField>
    </div>
  );
}