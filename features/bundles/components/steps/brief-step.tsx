"use client";

import { UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { MediaItem } from "@/features/media/types";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { MediaImage } from "@/components/ui/media-image";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";

interface BriefStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  briefGalleryValues: MediaItem[];
  onBriefGalleryAdd: (items: MediaItem[]) => void;
  onBriefGalleryRemove: (id: number) => void;
}

export function BriefStep({
  formMethods,
  briefGalleryValues,
  onBriefGalleryAdd,
  onBriefGalleryRemove,
}: BriefStepProps) {
  const { register } = formMethods;

  return (
    <div className="space-y-6">
      <FormField
        label="گالری بریف (تصاویر مرجع / نمونه) *"
        htmlFor="bundle-brief-gallery"
        error={formMethods.formState.errors.brief_gallery_media_ids?.message}
      >
        <div className="grid grid-cols-4 gap-2">
          {briefGalleryValues.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200"
            >
              <MediaImage
                src={item.url}
                alt={item.file_name || "بریف"}
                fill
                sizes="96px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => onBriefGalleryRemove(item.id)}
                className="absolute left-1 top-1 rounded-full bg-red-600 p-0.5 text-white opacity-0 transition group-hover:opacity-100"
                aria-label="حذف تصویر"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          <MediaUploader
            mode="multiple"
            accept="image/*"
            onSuccess={(data) => {
              const arr = (Array.isArray(data) ? data : [data]) as MediaItem[];
              onBriefGalleryAdd(arr);
            }}
          />
        </div>
      </FormField>

      <FormField
        label="توضیحات تکمیلی بریف *"
        htmlFor="bundle-brief-description"
        error={formMethods.formState.errors.brief_description?.message}
      >
        <Textarea
          id="bundle-brief-description"
          rows={6}
          placeholder="جزئیات بریف، نیازمندی‌ها و توضیحات تکمیلی..."
          {...register("brief_description")}
        />
      </FormField>
    </div>
  );
}