"use client";

import { useCallback, useEffect } from "react";
import { toast } from "react-toastify";
import { Bundle } from "../types/bundle.types";
import type { BundleFormValues } from "../schemas/bundle.schema";
import { useBundleFormState } from "../hooks/use-bundle-form-state";
import { mediaService } from "@/features/media/services/media.service";
import {
  canDeleteMedia,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { MediaItem } from "@/features/media/types";
import { BundleWizard } from "./bundle-wizard";
import { ProductOption } from "./bom-item-modal";

interface BundleFormProps {
  initialData?: Bundle | null;
  categories: { value: number; label: string; depth?: number }[];
  bundleTags: { value: number; label: string }[];
  // sady: گزینه‌های نشان برای انتخاب در اطلاعات پایه
  bundleBadges: { value: number; label: string }[];
  productOptions: ProductOption[];
  onSubmit: (values: BundleFormValues) => void;
  isLoading?: boolean;
  readOnly?: boolean;
  serverFieldErrors?: Record<string, string>;
}

export function BundleForm({
  initialData,
  categories,
  bundleTags,
  bundleBadges,
  productOptions,
  onSubmit,
  isLoading,
  readOnly = false,
  serverFieldErrors,
}: BundleFormProps) {
  const {
    formMethods,
    featuredImageValue,
    galleryValues,
    briefGalleryValues,
    uploadedMediaMap,
    setUploadedMediaMap,
  } = useBundleFormState(initialData);

  useEffect(() => {
    if (!serverFieldErrors) return;
    Object.entries(serverFieldErrors).forEach(([field, message]) => {
      formMethods.setError(
        field as Parameters<typeof formMethods.setError>[0],
        { type: "server", message }
      );
    });
  }, [serverFieldErrors, formMethods]);

  const setValue = formMethods.setValue;
  const { data: permissions } = usePermissions();
  const canDeleteMediaFiles = canDeleteMedia(permissions);

  const deleteIfUnused = useCallback(
    (id: number) => {
      if (uploadedMediaMap[id]) {
        if (canDeleteMediaFiles) {
          mediaService.delete(id).catch(() => undefined);
        }
        setUploadedMediaMap((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [uploadedMediaMap, setUploadedMediaMap, canDeleteMediaFiles]
  );

  const pushGallery = (key: "gallery_media_ids" | "brief_gallery_media_ids", items: MediaItem[]) => {
    setUploadedMediaMap((prev) => {
      const next = { ...prev };
      items.forEach((item) => {
        if (item?.id) next[item.id] = item;
      });
      return next;
    });
    const current = formMethods.getValues(key) ?? [];
    const newIds = items.map((item) => item.id).filter(Boolean);
    setValue(key, [...current, ...newIds], { shouldDirty: true, shouldValidate: true });
  };

  const popGallery = (key: "gallery_media_ids" | "brief_gallery_media_ids", id: number) => {
    deleteIfUnused(id);
    const current = formMethods.getValues(key) ?? [];
    setValue(
      key,
      current.filter((itemId) => itemId !== id),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const handlePublish = () => {
    formMethods
      .handleSubmit(onSubmit, () => {
        toast.error("لطفا تمام فیلدهای ضروری را تکمیل کنید");
      })()
      .catch(() => undefined);
  };

  return (
    <div className="text-right" dir="rtl">
      <BundleWizard
        formMethods={formMethods}
        bundleName={formMethods.watch("name") ?? initialData?.name ?? ""}
        isLoading={isLoading}
        categories={categories}
        bundleTags={bundleTags}
        bundleBadges={bundleBadges}
        productOptions={productOptions}
        featuredImageValue={featuredImageValue}
        galleryValues={galleryValues}
        briefGalleryValues={briefGalleryValues}
        uploadedMediaMap={uploadedMediaMap}
        setUploadedMediaMap={setUploadedMediaMap}
        onFeaturedSuccess={(item) => {
          setUploadedMediaMap((prev) => ({ ...prev, [item.id]: item }));
          setValue("featured_media_id", item.id, { shouldDirty: true, shouldValidate: true });
        }}
        onFeaturedRemove={() => {
          if (featuredImageValue) deleteIfUnused(featuredImageValue.id);
          setValue("featured_media_id", 0, { shouldDirty: true, shouldValidate: true });
        }}
        onGalleryAdd={(items) => pushGallery("gallery_media_ids", items)}
        onGalleryRemove={(id) => popGallery("gallery_media_ids", id)}
        onBriefGalleryAdd={(items) => pushGallery("brief_gallery_media_ids", items)}
        onBriefGalleryRemove={(id) => popGallery("brief_gallery_media_ids", id)}
        onPublish={handlePublish}
        readOnly={readOnly}
      />
    </div>
  );
}