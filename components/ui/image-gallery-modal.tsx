"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { MediaImage } from "./media-image";

interface GalleryImage {
  id?: number;
  url: string;
}

interface ImageGalleryModalProps {
  open: boolean;
  images: GalleryImage[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  title?: string;
}

/** Full-size image gallery with next/prev navigation (RTL aware). */
export function ImageGalleryModal({
  open,
  images,
  index,
  onIndexChange,
  onClose,
  title,
}: ImageGalleryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (images.length < 2) return;
      if (e.key === "ArrowLeft") onIndexChange((index + 1) % images.length);
      if (e.key === "ArrowRight")
        onIndexChange((index - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, index, images.length, onClose, onIndexChange]);

  if (!open || images.length === 0) return null;

  const current = images[index] ?? images[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative flex w-full max-w-4xl flex-col gap-3">
        <div className="flex items-center justify-between text-white">
          <span className="text-sm font-medium">{title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="rounded-md p-1 transition-colors hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* sady: نسبت تصویر 1:1 (مربع) */}
        <div className="relative mx-auto aspect-square w-full max-w-[min(100%,70vh)] overflow-hidden rounded-xl bg-black">
          <MediaImage
            src={current.url}
            alt={title ?? "تصویر"}
            fill
            sizes="100vw"
            className="object-contain"
          />
        </div>

        {images.length > 1 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                onIndexChange((index + 1) % images.length)
              }
              aria-label="قبلی"
              className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="text-xs text-white" dir="ltr">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() =>
                onIndexChange((index - 1 + images.length) % images.length)
              }
              aria-label="بعدی"
              className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
