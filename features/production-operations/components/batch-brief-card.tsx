"use client";

// features/production-operations/components/batch-brief-card.tsx
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ImageGalleryModal } from "@/components/ui/image-gallery-modal";
import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/utils";
import type { ProductionBatch } from "@/features/production-batches/types";

const MAX_THUMBS = 3;

/** Brief thumbnails (start) + description (end) for the operations page. */
export function BatchBriefCard({ batch }: { batch: ProductionBatch }) {
  const [expanded, setExpanded] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const gallery = batch.brief?.gallery ?? [];
  const images =
    gallery.length > 0
      ? gallery
      : batch.brief?.image
        ? [{ id: 0, url: batch.brief.image }]
        : [];
  const description = batch.brief?.notes ?? batch.brief?.description ?? null;

  if (images.length === 0 && !description) return null;

  const visible = images.slice(0, MAX_THUMBS);
  const overflow = images.length - visible.length;

  const openGallery = (index: number) => {
    setGalleryIndex(index);
    setGalleryOpen(true);
  };

  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-3 md:flex-row md:items-start">
        <div className="flex w-full flex-1 flex-col gap-2 text-right md:w-1/2">
          <h3 className="text-sm font-bold text-gray-900">بریف محصول</h3>
          {description ? (
            <>
              <p
                className={cn(
                  "text-justify text-xs leading-relaxed text-gray-600",
                  !expanded && "line-clamp-3"
                )}
              >
                {description}
              </p>
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="flex w-fit items-center gap-1 text-[11px] text-gray-500 transition-colors hover:text-gray-800"
              >
                {expanded ? "بستن" : "مشاهده بیشتر"}
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    expanded && "rotate-180"
                  )}
                />
              </button>
            </>
          ) : (
            <p className="text-xs text-gray-400">توضیحی ثبت نشده است.</p>
          )}
        </div>

        {images.length > 0 && (
          <div className="flex w-full shrink-0 flex-nowrap gap-2 overflow-hidden md:w-1/2">
            {visible.map((image, index) => (
              <button
                key={`${image.url}-${index}`}
                type="button"
                onClick={() => openGallery(index)}
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100 transition-opacity hover:opacity-90"
              >
                <MediaImage
                  src={image.url}
                  alt="بریف محصول"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
            {overflow > 0 && (
              <button
                type="button"
                onClick={() => openGallery(MAX_THUMBS)}
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-100"
              >
                +{overflow}
              </button>
            )}
          </div>
        )}
      </div>

      <ImageGalleryModal
        open={galleryOpen}
        images={images}
        index={galleryIndex}
        onIndexChange={setGalleryIndex}
        onClose={() => setGalleryOpen(false)}
        title="بریف محصول"
      />
    </>
  );
}
