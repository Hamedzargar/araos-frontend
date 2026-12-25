"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import { UseFormReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import { BUNDLE_STEPS, BundleFormValues } from "../schemas/bundle.schema";
import { MediaItem } from "@/features/media/types";
import { Button } from "@/components/ui/button";
import { BasicStep } from "./steps/basic-step";
import { BomStep } from "./steps/bom-step";
import { BriefStep } from "./steps/brief-step";
import { BrandingStep } from "./steps/branding-step";
import { OperationsStep } from "./steps/operations-step";
import { ReviewStep } from "./steps/review-step";
import { ProductOption } from "./bom-item-modal";

interface BundleWizardProps {
  formMethods: UseFormReturn<BundleFormValues>;
  bundleName: string;
  isLoading?: boolean;
  categories: { value: number; label: string; depth?: number }[];
  bundleTags: { value: number; label: string }[];
  // sady: گزینه‌های نشان برای BasicStep
  bundleBadges: { value: number; label: string }[];
  productOptions: ProductOption[];
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  briefGalleryValues: MediaItem[];
  uploadedMediaMap: Record<number, MediaItem>;
  setUploadedMediaMap: React.Dispatch<React.SetStateAction<Record<number, MediaItem>>>;
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
  onBriefGalleryAdd: (items: MediaItem[]) => void;
  onBriefGalleryRemove: (id: number) => void;
  onPublish: () => void;
  readOnly?: boolean;
}

export function BundleWizard({
  formMethods,
  bundleName,
  isLoading,
  categories,
  bundleTags,
  bundleBadges,
  productOptions,
  featuredImageValue,
  galleryValues,
  briefGalleryValues,
  uploadedMediaMap,
  setUploadedMediaMap,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
  onBriefGalleryAdd,
  onBriefGalleryRemove,
  onPublish,
  readOnly = false,
}: BundleWizardProps) {
  const [current, setCurrent] = useState(0);
  const last = BUNDLE_STEPS.length - 1;

  const validateStep = async () => {
    const fieldsToValidate: (keyof BundleFormValues)[] =
      current === 0
        ? ["name", "bundle_category_id", "bundle_tag_ids", "minimum_order_quantity", "site_description", "sale_description", "featured_media_id"]
        : current === 1
          ? ["moq", "bom"]
          : current === 2
            ? ["brief_gallery_media_ids", "brief_description"]
            : current === 3
              ? ["brandings"]
              : [];
    if (fieldsToValidate.length === 0) return true;
    return await formMethods.trigger(fieldsToValidate);
  };

  const next = async () => {
    if (readOnly) {
      setCurrent((c) => Math.min(c + 1, last));
      return;
    }
    const ok = await validateStep();
    if (ok) {
      setCurrent((c) => Math.min(c + 1, last));
    } else {
      toast.error("لطفا تمام فیلدهای ضروری را تکمیل کنید");
    }
  };
  const prev = () => setCurrent((c) => Math.max(c - 1, 0));

  return (
    <div>
      <ol className="mb-8 flex flex-wrap items-center gap-2">
        {BUNDLE_STEPS.map((label, i) => {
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
                    active
                      ? "bg-white/25"
                      : done
                        ? "bg-main-600 text-white"
                        : "bg-gray-300 text-gray-600"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < last && <span className="h-px w-4 bg-gray-300" />}
            </li>
          );
        })}
      </ol>

      <div
        className={cn(
          "rounded-xl border border-gray-200 p-6",
          readOnly && "pointer-events-none opacity-80"
        )}
      >
        {current === 0 && (
          <BasicStep
            formMethods={formMethods}
            categories={categories}
            bundleTags={bundleTags}
            bundleBadges={bundleBadges}
            featuredImageValue={featuredImageValue}
            galleryValues={galleryValues}
            onFeaturedSuccess={onFeaturedSuccess}
            onFeaturedRemove={onFeaturedRemove}
            onGalleryAdd={onGalleryAdd}
            onGalleryRemove={onGalleryRemove}
          />
        )}
        {current === 1 && (
          <BomStep formMethods={formMethods} productOptions={productOptions} bundleName={bundleName} />
        )}
        {current === 2 && (
          <BriefStep
            formMethods={formMethods}
            briefGalleryValues={briefGalleryValues}
            onBriefGalleryAdd={onBriefGalleryAdd}
            onBriefGalleryRemove={onBriefGalleryRemove}
          />
        )}
        {current === 3 && (
          <BrandingStep
            formMethods={formMethods}
            uploadedMediaMap={uploadedMediaMap}
            setUploadedMediaMap={setUploadedMediaMap}
          />
        )}
        {current === 4 && <OperationsStep />}
        {current === 5 && (
          <ReviewStep
            formMethods={formMethods}
            categories={categories}
          />
        )}
      </div>

      <div className={cn("mt-6 flex items-center", current === 0 ? "justify-end" : "justify-between")}>
        {current > 0 && (
          <Button variant="ghost" onClick={prev}>
            <ChevronRight className="h-4 w-4" />
            قبلی
          </Button>
        )}
        {current === last ? (
          readOnly ? null : (
            <Button variant="primary" disabled={isLoading} onClick={onPublish}>
              {isLoading ? "در حال ذخیره‌سازی..." : "ثبت نهایی محصول"}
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