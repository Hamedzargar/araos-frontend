"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ProductFormValues } from "../../schemas/product.schema";
import { MediaItem } from "../../types/product.types";
import { ProductCategorySelectOption } from "../../types/product.types";
import type { ColorSelectOption } from "@/features/colors/types";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { treeOptionLabel } from "@/lib/tree-options";
import { VariationEditor } from "../variation-editor";
import { ProductMediaFields } from "../product-media-fields";

interface BasicInfoStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
  isPrinted: boolean;
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  colors: ColorSelectOption[];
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
  colors,
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
}: BasicInfoStepProps) {
  const { register, control } = formMethods;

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
          formatOptionLabel={(opt) => treeOptionLabel(opt)}
        />
      )}
    />
  );

  return (
    <div className="space-y-6">
      {/* Name */}
      <FormField
        label="نام کالا *"
        htmlFor="product-name"
        error={formMethods.formState.errors.name?.message}
      >
        <Input id="product-name" placeholder="نام کامل کالا" {...register("name")} />
      </FormField>

      <FormField
        label="کد سپیدار"
        htmlFor="product-sepidar-code"
        error={formMethods.formState.errors.product_sepidar_code?.message}
      >
        <Input
          id="product-sepidar-code"
          dir="ltr"
          placeholder="مثال: PRD-0001"
          {...register("product_sepidar_code")}
        />
      </FormField>

      {/* Variations (both types) */}
      <VariationEditor formMethods={formMethods} colors={colors} />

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
      <FormField label="توضیحات کالا" htmlFor="product-short-description">
        <Textarea
          id="product-short-description"
          rows={4}
          placeholder="توضیح مختصر کالا"
          {...register("short_description")}
        />
      </FormField>
    </div>
  );
}