"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import { ProductFormValues } from "../../schemas/product.schema";
import { ProductCategorySelectOption } from "../../types/product.types";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { Select } from "@/components/ui/select";
import { WeightConverter } from "../weight-converter";
import { ProductFilesEditor, ExistingProductFile } from "../product-files-editor";
import { MediaItem } from "../../types/product.types";

interface SpecsStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
  isPrinted: boolean;
  unitOfMeasures: ProductCategorySelectOption[];
  uploadedMediaMap: Record<number, MediaItem>;
  setUploadedMediaMap: React.Dispatch<React.SetStateAction<Record<number, MediaItem>>>;
  existingFiles: ExistingProductFile[];
}

export function SpecsStep({
  formMethods,
  isPrinted,
  unitOfMeasures,
  uploadedMediaMap,
  setUploadedMediaMap,
  existingFiles,
}: SpecsStepProps) {
  const { control, register, setValue, watch } = formMethods;

  const uomSelect = (name: "unit_of_measure_id" | "material_uom_id", instanceId: string, placeholder: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <Select
          instanceId={instanceId}
          isClearable
          placeholder={placeholder}
          options={unitOfMeasures}
          value={unitOfMeasures.find((o) => o.value === value) ?? null}
          onChange={(opt) => onChange(opt ? opt.value : null)}
        />
      )}
    />
  );

/* ---------- Non-printed: uom + weight + dimensions ---------- */
  if (!isPrinted) {
    return (
      <div className="space-y-6">
        <FormField
          label="واحد اندازه‌گیری محصول *"
          htmlFor="product-uom"
          error={formMethods.formState.errors.unit_of_measure_id?.message}
        >
          {uomSelect("unit_of_measure_id", "product-uom", "انتخاب واحد...")}
        </FormField>

        <WeightConverter
          value={{
            weight_enabled: watch("weight_enabled"),
            weight_value: watch("weight_value"),
            weight_unit: watch("weight_unit") ?? "kg",
            weight_kg: watch("weight_kg"),
          }}
          onChange={(patch) => {
            Object.entries(patch).forEach(([k, v]) =>
              setValue(k as "weight_enabled", v as never, { shouldDirty: true })
            );
          }}
          error={formMethods.formState.errors.weight_value?.message}
        />

        <div className="space-y-3 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">ابعاد</h3>
            <Toggle
              checked={watch("dimensions_enabled")}
              onChange={(v) => setValue("dimensions_enabled", v, { shouldDirty: true })}
              label={watch("dimensions_enabled") ? "فعال" : "خاموش"}
            />
          </div>
        {watch("dimensions_enabled") && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                label="طول (cm) *"
                htmlFor="product-length"
                error={formMethods.formState.errors.length?.message}
              >
                <Input
                  id="product-length"
                  type="number"
                  dir="ltr"
                  {...register("length", { valueAsNumber: true })}
                />
              </FormField>
              <FormField
                label="عرض (cm) *"
                htmlFor="product-width"
                error={formMethods.formState.errors.width?.message}
              >
                <Input
                  id="product-width"
                  type="number"
                  dir="ltr"
                  {...register("width", { valueAsNumber: true })}
                />
              </FormField>
              <FormField
                label="ارتفاع (cm) *"
                htmlFor="product-height"
                error={formMethods.formState.errors.height?.message}
              >
                <Input
                  id="product-height"
                  type="number"
                  dir="ltr"
                  {...register("height", { valueAsNumber: true })}
                />
              </FormField>
            </div>
          )}
        </div>

      {/* Files (general) */}
      <ProductFilesEditor
        formMethods={formMethods}
        title="فایل های محصول"
        question="آیا این آیتم نیاز به فایل دارد؟"
        uploadedMediaMap={uploadedMediaMap}
        setUploadedMediaMap={setUploadedMediaMap}
        existingFiles={existingFiles}
      />
    </div>
  );
  }

  /* ---------- Printed: material + uom + fixed size (boxed/unboxed) ---------- */
  const sizeType = watch("size_type");
  const sizeEnabled = watch("has_fixed_size");

  const numField = (
    name: "box_length" | "box_width" | "box_height",
    label: string,
    disabled: boolean
  ) => (
    <FormField
      label={`${label} *`}
      htmlFor={`printed-${name}`}
      error={formMethods.formState.errors[name]?.message}
    >
      <Input
        id={`printed-${name}`}
        type="number"
        dir="ltr"
        disabled={disabled}
        {...register(name, { valueAsNumber: true })}
      />
    </FormField>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="جنس *"
          htmlFor="product-material"
          error={formMethods.formState.errors.material?.message}
        >
          <Input
            id="product-material"
            placeholder="مثلاً: سلفون مات، کرافت"
            {...register("material")}
          />
        </FormField>
        <FormField
          label="واحد جنس *"
          htmlFor="product-material-uom"
          error={formMethods.formState.errors.material_uom_id?.message}
        >
          {uomSelect("material_uom_id", "product-material-uom", "انتخاب واحد متریال...")}
        </FormField>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            سایز این آیتم مشخص است؟
          </h3>
          <Toggle
            checked={sizeEnabled}
            onChange={(v) => setValue("has_fixed_size", v, { shouldDirty: true })}
            label={sizeEnabled ? "بله" : "خیر"}
          />
        </div>

        {sizeEnabled && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: "boxed", label: "جعبه" },
                  { value: "unboxed", label: "غیر جعبه" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("size_type", opt.value, { shouldDirty: true })}
                  className={cn(
                    "rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
                    sizeType === opt.value
                      ? "border-main-600 bg-main-50 text-main-700"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {formMethods.formState.errors.size_type && (
              <p className="text-xs text-red-500">
                {formMethods.formState.errors.size_type.message}
              </p>
            )}

            {sizeType === "boxed" && (
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-100 p-4 sm:grid-cols-3">
                {numField("box_length", "طول (cm)", false)}
                {numField("box_width", "عرض (cm)", false)}
                {numField("box_height", "ارتفاع (cm)", false)}
              </div>
            )}

            {sizeType === "unboxed" && (
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-100 p-4 sm:grid-cols-2">
                {numField("box_length", "طول (cm)", sizeType !== "unboxed")}
                {numField("box_width", "عرض (cm)", sizeType !== "unboxed")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Files (printed) — گام دوم: منطق شرطی چاپ */}
      <ProductFilesEditor
        formMethods={formMethods}
        title="گام دوم: منطق شرطی چاپ"
        question="آیا این آیتم عملیات چاپی یا خدمات پس از چاپ دارد؟"
        uploadedMediaMap={uploadedMediaMap}
        setUploadedMediaMap={setUploadedMediaMap}
        existingFiles={existingFiles}
      />
    </div>
  );
}