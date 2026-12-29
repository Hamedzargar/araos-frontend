"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { ProductFormValues, getSteps } from "../schemas/product.schema";
import { Button } from "@/components/ui/button";
import { BasicInfoStep } from "./steps/basic-info-step";
import { SpecsStep } from "./steps/specs-step";
import { AdditionalInfoStep } from "./steps/additional-info-step";
import { SummaryStep } from "./steps/summary-step";
import { ProductCategorySelectOption } from "../types/product.types";
import { MediaItem } from "../types/product.types";
import type { ColorSelectOption } from "@/features/colors/types";
import { ExistingProductFile } from "./product-files-editor";

interface ProductWizardProps {
  formMethods: ReturnType<typeof import("../hooks/use-product-form-state").useProductFormState>["formMethods"];
  isPrinted: boolean;
  isLoading?: boolean;
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  unitOfMeasures: ProductCategorySelectOption[];
  colors: ColorSelectOption[];
  depotWarehouses: ProductCategorySelectOption[];
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  uploadedMediaMap: Record<number, MediaItem>;
  setUploadedMediaMap: React.Dispatch<React.SetStateAction<Record<number, MediaItem>>>;
  existingFiles: ExistingProductFile[];
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
  onPublish: () => void;
  readOnly?: boolean;
}

export function ProductWizard({
  formMethods,
  isPrinted,
  isLoading,
  categories,
  brands,
  unitOfMeasures,
  colors,
  depotWarehouses,
  featuredImageValue,
  galleryValues,
  uploadedMediaMap,
  setUploadedMediaMap,
  existingFiles,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
  onPublish,
  readOnly = false,
}: ProductWizardProps) {
  const steps = getSteps(isPrinted ? "printed" : "general");
  const [current, setCurrent] = useState(0);

  // Fields validated per step. Shared by step-advance validation AND by the
  // final-save error-to-step mapping, so the two can never diverge.
  const stepFields: (keyof ProductFormValues)[][] = [
    ["name", "variations", "category_id", "featured_media_id"],
    isPrinted
      ? ["material", "size_type", "box_length", "box_width", "box_height", "files"]
      : ["unit_of_measure_id", "weight_value", "length", "width", "height", "files"],
    ["expiration_date"],
    [],
  ];

  const validateStep = async () => {
    const fieldsToValidate = stepFields[current] ?? [];
    if (fieldsToValidate.length === 0) return true;
    return await formMethods.trigger(fieldsToValidate);
  };

  const next = async () => {
    if (readOnly) {
      setCurrent((c) => Math.min(c + 1, steps.length - 1));
      return;
    }
    const ok = await validateStep();
    if (ok) {
      setCurrent((c) => Math.min(c + 1, steps.length - 1));
      return;
    }
    const { key } = firstErrorField();
    toast.error(
      errorMessageOf(key) || "لطفا تمام فیلدهای ضروری را تکمیل کنید"
    );
  };
  const prev = () => setCurrent((c) => Math.max(c - 1, 0));

  const firstErrorField = () => {
    const keys = Object.keys(formMethods.formState.errors);
    for (const key of keys) {
      const hasInStep = (list: (keyof ProductFormValues)[]) =>
        list.some((f) => key === f || key.startsWith(`${f}.`));
      const step = stepFields.findIndex(hasInStep);
      if (step !== -1) return { key, step };
    }
    return { key: keys[0] ?? "", step: 0 };
  };

  const errorMessageOf = (key: string): string | undefined => {
    const err = (formMethods.formState.errors as Record<string, unknown>)[key];
    if (!err) return undefined;
    if (typeof err === "object" && "message" in err && typeof (err as { message?: unknown }).message === "string") {
      return (err as { message: string }).message;
    }
    if (Array.isArray(err)) {
      const root = (err as { root?: { message?: string } }[]).find((item) => item?.root?.message);
      if (root?.root?.message) return root.root.message;
      for (const item of err) {
        if (item && typeof item === "object") {
          const first = Object.values(item).find(
            (v): v is { message?: string } =>
              typeof v === "object" && v !== null && "message" in v
          );
          if (first?.message) return first.message;
        }
      }
    }
    return undefined;
  };

  // Same full-schema check used by step advance AND final publish; on failure it
  // jumps to the step holding the first error and surfaces that step's fields.
  const gotoErrorStep = async () => {
    const { key, step } = firstErrorField();
    if (step !== current) setCurrent(step);
    await formMethods.trigger(stepFields[step] ?? []);
    const message = errorMessageOf(key);
    toast.error(message || "خطاهایی در فرم وجود دارد — به مرحله مربوطه منتقل شدید");
  };

  const handleFinalPublish = async () => {
    const ok = await formMethods.trigger();
    if (ok) {
      onPublish();
      return;
    }
    await gotoErrorStep();
  };

  const stepProps = {
    formMethods,
    isPrinted,
    categories,
    brands,
    unitOfMeasures,
    colors,
    depotWarehouses,
    featuredImageValue,
    galleryValues,
    uploadedMediaMap,
    setUploadedMediaMap,
    existingFiles,
    onFeaturedSuccess,
    onFeaturedRemove,
    onGalleryAdd,
    onGalleryRemove,
  };

  return (
    <div>
      {/* Stepper */}
      <ol className="mb-8 flex flex-wrap items-center gap-2">
        {steps.map((label, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <li key={label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => i < current && setCurrent(i)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-main-600 text-white"
                    : done
                      ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200"
                      : "bg-gray-100 text-gray-500"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    active ? "bg-white/25" : done ? "bg-main-600 text-white" : "bg-gray-300 text-gray-600"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < steps.length - 1 && (
                <span className="h-px w-4 bg-gray-300" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Step content */}
      <div
        className={cn(
          "rounded-xl border border-gray-200 p-6",
          readOnly && "pointer-events-none opacity-80"
        )}
      >
        {current === 0 && <BasicInfoStep {...stepProps} />}
        {current === 1 && <SpecsStep {...stepProps} />}
        {current === 2 && <AdditionalInfoStep {...stepProps} />}
        {current === 3 && (
          <SummaryStep
            formMethods={formMethods}
            categories={categories}
            brands={brands}
            unitOfMeasures={unitOfMeasures}
            colors={colors}
            depotWarehouses={depotWarehouses}
          />
        )}
      </div>

      {/* Nav */}
      <div className={cn("mt-6 flex items-center", current === 0 ? "justify-end" : "justify-between")}>
        {current > 0 && (
          <Button variant="ghost" onClick={prev}>
            <ChevronRight className="h-4 w-4" />
            قبلی
          </Button>
        )}
        {current === steps.length - 1 ? (
          readOnly ? null : (
            <Button variant="primary" disabled={isLoading} onClick={handleFinalPublish}>
              {isLoading ? "در حال انتشار..." : "ثبت نهایی کالا"}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )
        ) : (
          <Button variant="primary" onClick={next}>
            بعدی
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}