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
import { ExistingProductFile } from "./product-files-editor";

interface ProductWizardProps {
  formMethods: ReturnType<typeof import("../hooks/use-product-form-state").useProductFormState>["formMethods"];
  isPrinted: boolean;
  isLoading?: boolean;
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  suppliers: ProductCategorySelectOption[];
  unitOfMeasures: ProductCategorySelectOption[];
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
}

export function ProductWizard({
  formMethods,
  isPrinted,
  isLoading,
  categories,
  brands,
  suppliers,
  unitOfMeasures,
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
}: ProductWizardProps) {
  const steps = getSteps(isPrinted ? "printed" : "general");
  const [current, setCurrent] = useState(0);

  const validateStep = async () => {
    const fieldsToValidate: (keyof ProductFormValues)[] =
      current === 0
        ? ["name", "variations", "category_id", "suppliers", "featured_media_id"]
        : current === 1
          ? isPrinted
            ? ["material", "material_uom_id", "size_type", "box_length", "box_width", "box_height", "files"]
            : ["unit_of_measure_id", "weight_value", "length", "width", "height", "files"]
          : [];
    if (fieldsToValidate.length === 0) return true;
    return await formMethods.trigger(fieldsToValidate);
  };

  const next = async () => {
    const ok = await validateStep();
    if (ok) {
      setCurrent((c) => Math.min(c + 1, steps.length - 1));
    } else {
      toast.error("لطفا تمام فیلدهای ضروری را تکمیل کنید");
    }
  };
  const prev = () => setCurrent((c) => Math.max(c - 1, 0));

  const stepProps = {
    formMethods,
    isPrinted,
    categories,
    brands,
    suppliers,
    unitOfMeasures,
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
      <div className="rounded-xl border border-gray-200 p-6">
        {current === 0 && <BasicInfoStep {...stepProps} />}
        {current === 1 && <SpecsStep {...stepProps} />}
        {current === 2 && <AdditionalInfoStep {...stepProps} />}
        {current === 3 && (
          <SummaryStep
            formMethods={formMethods}
            categories={categories}
            brands={brands}
            unitOfMeasures={unitOfMeasures}
          />
        )}
      </div>

      {/* Nav */}
      <div className="mt-6 flex items-center justify-between">
        <Button variant="ghost" onClick={prev} disabled={current === 0}>
          <ChevronRight className="h-4 w-4" />
          قبلی
        </Button>
        {current === steps.length - 1 ? (
          <Button variant="primary" disabled={isLoading} onClick={onPublish}>
            {isLoading ? "در حال ذخیره‌سازی..." : "ثبت نهایی محصول"}
            <ChevronLeft className="h-4 w-4" />
          </Button>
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