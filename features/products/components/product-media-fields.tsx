"use client";

import { useRef, useState } from "react";
import { X, Plus, Upload, Loader2 } from "lucide-react";
import { MediaItem } from "@/features/media/types";
import { mediaService } from "@/features/media/services/media.service";
import { Modal } from "@/components/ui/modal";
import { MediaImage } from "@/components/ui/media-image";

interface ProductMediaFieldsProps {
  featuredImageValue: MediaItem | null;
  galleryValues: MediaItem[];
  onFeaturedSuccess: (item: MediaItem) => void;
  onFeaturedRemove: () => void;
  onGalleryAdd: (items: MediaItem[]) => void;
  onGalleryRemove: (id: number) => void;
  featuredRequired?: boolean;
}

const MAX_GRID = 4;

/** Left: gallery 2x2 grid (small) — Right: featured image (big) */
export function ProductMediaFields({
  featuredImageValue,
  galleryValues,
  onFeaturedSuccess,
  onFeaturedRemove,
  onGalleryAdd,
  onGalleryRemove,
  featuredRequired = false,
}: ProductMediaFieldsProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const featuredInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  const overflow = galleryValues.length - MAX_GRID;
  const showManageTile = overflow > 0;
  const extraGalleryItems = galleryValues.slice(MAX_GRID);

  const uploadGallery = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const uploaded: MediaItem[] = [];
      for (const file of Array.from(files)) {
        uploaded.push(await mediaService.upload(file));
      }
      onGalleryAdd(uploaded);
    } finally {
      setIsUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const uploadFeatured = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const item = await mediaService.upload(files[0]);
      onFeaturedSuccess(item);
    } finally {
      setIsUploading(false);
      if (featuredInputRef.current) featuredInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      {/* Labels to distinguish the two areas */}
      <div className="mb-2 flex items-center gap-4 text-xs font-medium text-gray-600">
        <span className="flex-[2]">تصویر اصلی{featuredRequired ? " *" : ""}</span>
        <span className="flex-[2]">گالری تصاویر</span>
      </div>

      <div className="w-full flex items-stretch gap-4">
        {/* FIRST (right in RTL): Featured image (big) */}
        <div className="flex-[2]">
          {/* sady: نسبت تصویر 1:1 (مربع) */}
          <div className="relative aspect-square w-full bg-off-50 border border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors group overflow-hidden">
            {featuredImageValue ? (
              <>
                <MediaImage
                  src={featuredImageValue.url}
                  alt={featuredImageValue.file_name || "تصویر اصلی"}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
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
              </>
            ) : (
              <button
                type="button"
                onClick={() => featuredInputRef.current?.click()}
                disabled={isUploading}
                className="w-full h-full flex flex-col items-center justify-center gap-3 disabled:opacity-50"
              >
                <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center">
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
                  ) : (
                    <Upload className="w-8 h-8 text-gray-500" />
                  )}
                </div>
                <div className="flex flex-col gap-1 text-center">
                  <h3 className="text-sm font-bold text-gray-800">بارگذاری تصویر اصلی</h3>
                  <p className="text-xs text-gray-500">فرمت‌های مجاز: JPG، PNG</p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* SECOND (left in RTL): Gallery 2x2 grid (small) */}
        <div className="flex-[2] grid grid-cols-2 gap-4">
          {Array.from({ length: MAX_GRID }).map((_, index) => {
            if (showManageTile && index === MAX_GRID - 1) {
              return (
                <button
                  key="manage-tile"
                  type="button"
                  onClick={() => setManageOpen(true)}
                  className="aspect-square bg-off-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <span className="text-lg font-bold text-main-600">+{overflow}</span>
                  <span className="text-[10px] text-gray-400">مدیریت</span>
                </button>
              );
            }

            const item = galleryValues[index];
            if (item) {
              return (
                <div
                  key={item.id}
                  className="relative aspect-square bg-off-50 border border-gray-300 rounded-xl overflow-hidden group"
                >
                  <MediaImage
                    src={item.url}
                    alt={item.file_name || "گالری"}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onGalleryRemove(item.id)}
                    aria-label="حذف تصویر"
                    className="absolute left-2 top-2 rounded-full bg-red-600 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            }

            return (
              <button
                key={`gallery-empty-${index}`}
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={isUploading}
                className="aspect-square bg-off-50 border border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {isUploading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                ) : (
                  <Plus className="w-6 h-6 text-gray-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => uploadGallery(e.target.files)}
      />
      <input
        ref={featuredInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => uploadFeatured(e.target.files)}
      />

      {/* Manage extra gallery items (>4) */}
      <Modal
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        title="مدیریت گالری"
        description="افزودن یا حذف تصاویر گالری"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {extraGalleryItems.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200"
              >
                <MediaImage
                  src={item.url}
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
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن تصویر
            </button>
            <span className="text-xs text-gray-400">تصویر جدید اضافه کنید</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}