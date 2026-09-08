"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  isEditMode: boolean;
  isLoading?: boolean;
  categories: { value: number; label: string }[];
  bundleTags: { value: number; label: string }[];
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
}

export function BundleWizard({
  formMethods,
  bundleName,
  isEditMode,
  isLoading,
  categories,
  bundleTags,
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
}: BundleWizardProps) {
  const [current, setCurrent] = useState(0);
  const last = BUNDLE_STEPS.length - 1;

  const bom = formMethods.watch("bom") ?? [];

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
                      ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200 dark:bg-main-950/40 dark:text-main-300"
                      : "bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    active
                      ? "bg-white/25"
                      : done
                        ? "bg-main-600 text-white"
                        : "bg-gray-300 text-gray-600 dark:bg-zinc-700 dark:text-zinc-300"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < last && <span className="h-px w-4 bg-gray-300 dark:bg-zinc-700" />}
            </li>
          );
        })}
      </ol>

      <div className="rounded-xl border border-gray-200 p-6 dark:border-zinc-700 dark:bg-zinc-800/30">
        {current === 0 && (
          <BasicStep
            formMethods={formMethods}
            categories={categories}
            bundleTags={bundleTags}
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
            bom={bom}
            uploadedMediaMap={uploadedMediaMap}
            setUploadedMediaMap={setUploadedMediaMap}
          />
        )}
        {current === 4 && <OperationsStep />}
        {current === 5 && (
          <ReviewStep
            formMethods={formMethods}
            isLoading={isLoading}
            isEditMode={isEditMode}
            onPublish={onPublish}
          />
        )}
      </div>

      {current < last && (
        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setCurrent((c) => Math.max(c - 1, 0))} disabled={current === 0}>
            <ChevronRight className="h-4 w-4" />
            قبلی
          </Button>
          <Button variant="primary" onClick={() => setCurrent((c) => Math.min(c + 1, last))}>
            بعدی
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}