"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { MediaItem } from "@/features/media/types";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { Modal } from "@/components/ui/modal";
import { resolveMediaUrl } from "@/features/media/services/media.service";

interface ProductMediaFieldsProps {
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
}

/** Big featured image + gallery grid (4 tiles, overage managed in a popup). */
export function ProductMediaFields({
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
}: ProductMediaFieldsProps) {
  const [manageOpen, setManageOpen] = useState(false);
  const MAX_VISIBLE = 4;

  const visible = galleryValues.slice(0, MAX_VISIBLE - 1);
  const overflow = galleryValues.length - (MAX_VISIBLE - 1);
  const showOverageTile = galleryValues.length >= MAX_VISIBLE;
  const showUploadTile = !showOverageTile && galleryValues.length < 4;

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Featured (big) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            تصویر اصلی
          </label>
          {featuredImageValue ? (
            <div className="group relative h-64 w-full overflow-hidden rounded-xl border border-gray-200 dark:border-zinc-700">
              <Image
                src={resolveMediaUrl(featuredImageValue.url)}
                alt={featuredImageValue.file_name || "تصویر اصلی"}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={onFeaturedRemove}
                aria-label="حذف تصویر اصلی"
                className="absolute left-2 top-2 rounded-full bg-red-600 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex h-64 w-full items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 dark:border-zinc-700 dark:bg-zinc-800/50">
              <span className="text-xs text-gray-400">تصویر اصلی محصول</span>
            </div>
          )}
          <MediaUploader
            mode="single"
            accept="image/*"
            value={featuredImageValue}
            onSuccess={(data) => {
              const item = Array.isArray(data) ? data[0] : (data as MediaItem);
              if (item?.id) onFeaturedSuccess(item);
            }}
          />
        </div>

        {/* Gallery */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            گالری تصاویر
          </label>
          <div className="grid grid-cols-4 gap-2">
            {visible.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-700"
              >
                <Image
                  src={resolveMediaUrl(item.url)}
                  alt={item.file_name || "گالری"}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => onGalleryRemove(item.id)}
                  aria-label="حذف تصویر"
                  className="absolute left-1 top-1 rounded-full bg-red-600 p-0.5 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {showOverageTile && (
              <button
                type="button"
                onClick={() => setManageOpen(true)}
                className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-main-500 bg-main-50 text-main-600 transition-colors hover:bg-main-100 dark:bg-main-950/30 dark:text-main-400"
              >
                <span className="text-lg font-bold">{`+${overflow}`}</span>
                <span className="text-[10px]">مدیریت</span>
              </button>
            )}

            {showUploadTile && (
              <MediaUploader
                mode="multiple"
                accept="image/*"
                onSuccess={(data) => {
                  const arr = (Array.isArray(data) ? data : [data]) as MediaItem[];
                  onGalleryAdd(arr);
                }}
              />
            )}
          </div>
          <p className="text-xs text-gray-400">
            تا ۳ تصویر مستقیم؛ با تصویر چهارم به‌بعد از «مدیریت» استفاده کنید.
          </p>
        </div>
      </div>

      <Modal
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        title="مدیریت گالری"
        description="افزودن یا حذف تصاویر گالری"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {galleryValues.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-700"
              >
                <Image
                  src={resolveMediaUrl(item.url)}
                  alt={item.file_name || "گالری"}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => onGalleryRemove(item.id)}
                  aria-label="حذف تصویر"
                  className="absolute left-1 top-1 rounded-full bg-red-600 p-1 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {galleryValues.length === 0 && (
              <p className="col-span-3 py-6 text-center text-xs text-gray-400">
                هنوز تصویری در گالری نیست.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <MediaUploader
              mode="multiple"
              accept="image/*"
              onSuccess={(data) => {
                const arr = (Array.isArray(data) ? data : [data]) as MediaItem[];
                onGalleryAdd(arr);
              }}
            />
            <span className="text-xs text-gray-400">تصویر جدید اضافه کنید</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}