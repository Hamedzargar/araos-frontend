"use client";

import { useState } from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { cn, toEnglishDigits } from "@/lib/utils";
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

// sady: ورودی ابعاد فقط عدد (با اعشار)؛ پشتیبانی از ارقام فارسی/عربی و تبدیل به عدد انگلیسی
function DimensionInput({
  id,
  value,
  onChange,
  onBlur,
  disabled,
}: {
  id: string;
  value: number | null | undefined;
  onChange: (value: number | undefined) => void;
  onBlur?: () => void;
  disabled?: boolean;
}) {
  const [prevValue, setPrevValue] = useState(value);
  const [text, setText] = useState(
    value != null && !Number.isNaN(value) ? String(value) : ""
  );

  if (value !== prevValue) {
    setPrevValue(value);
    const parsed = text === "" ? undefined : Number(text);
    if (parsed !== value) {
      setText(value != null && !Number.isNaN(value) ? String(value) : "");
    }
  }

  return (
    <Input
      id={id}
      type="text"
      inputMode="decimal"
      title="فقط عدد"
      dir="ltr"
      disabled={disabled}
      value={text}
      onBlur={onBlur}
      onChange={(e) => {
        const cleaned = toEnglishDigits(e.target.value).replace(/[^0-9.]/g, "");
        const firstDot = cleaned.indexOf(".");
        const next =
          firstDot === -1
            ? cleaned
            : `${cleaned.slice(0, firstDot + 1)}${cleaned
                .slice(firstDot + 1)
                .replace(/\./g, "")}`;
        setText(next);
        if (next === "" || next === ".") {
          onChange(undefined);
          return;
        }
        const parsed = Number(next);
        if (Number.isFinite(parsed)) onChange(parsed);
      }}
    />
  );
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

  const uomSelect = (name: "unit_of_measure_id", instanceId: string, placeholder: string) => (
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

  // sady: ورودی ابعاد فقط عدد (با اعشار)؛ پشتیبانی از ارقام فارسی/عربی و تبدیل به عدد انگلیسی
  const dimensionField = (
    name: "length" | "width" | "height" | "box_length" | "box_width" | "box_height",
    label: string,
    id: string,
    disabled = false
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField
          label={`${label} *`}
          htmlFor={id}
          error={formMethods.formState.errors[name]?.message}
        >
          <DimensionInput
            id={id}
            disabled={disabled}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        </FormField>
      )}
    />
  );

/* ---------- Non-printed: uom + weight + dimensions ---------- */
  if (!isPrinted) {
    return (
      <div className="space-y-6">
        <FormField
          label="واحد اندازه‌گیری کالا *"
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
              {dimensionField("length", "طول (cm)", "product-length")}
              {dimensionField("width", "عرض (cm)", "product-width")}
              {dimensionField("height", "ارتفاع (cm)", "product-height")}
            </div>
          )}
        </div>

      {/* Files (general) */}
      <ProductFilesEditor
        formMethods={formMethods}
        title="فایل های کالا"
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
  ) => dimensionField(name, label, `printed-${name}`, disabled);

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
          label="واحد اندازه‌گیری کالا"
          htmlFor="product-uom"
          error={formMethods.formState.errors.unit_of_measure_id?.message}
        >
          {uomSelect("unit_of_measure_id", "product-uom", "انتخاب واحد...")}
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