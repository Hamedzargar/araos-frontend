"use client";

import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Loader2, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import { MediaItem } from "../types";
import { mediaService } from "../services/media.service";
import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/utils";

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;

/** Whether a media record should render as an image thumbnail (vs a file chip). */
function isImage(item: MediaItem) {
  if (item.mime_type) return item.mime_type.startsWith("image/");
  return IMAGE_EXT.test(item.file_name ?? item.url);
}

/** Client-side check of a file against an `accept` list (mime or `.ext`). */
function isAllowed(file: File, accept: string) {
  const parts = accept
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length === 0 || parts.includes("*") || parts.includes("*/*")) {
    return true;
  }
  return parts.some((part) => {
    if (part.startsWith(".")) return file.name.toLowerCase().endsWith(part);
    if (part.endsWith("/*")) return file.type.startsWith(part.slice(0, -1));
    return file.type === part;
  });
}

interface MediaUploaderProps {
  mode?: "single" | "multiple";
  accept?: string;
  value?: MediaItem | MediaItem[] | null;
  onSuccess: (data: MediaItem | MediaItem[]) => void;
  onRemove?: (id: number) => void;
  /** "grid" (default) = small square tiles; "dropzone" = one large drop area. */
  variant?: "grid" | "dropzone";
  /** Dropzone variant only: hide the uploaded item list (render it elsewhere). */
  showItems?: boolean;
  /** Maximum number of files (multiple mode). */
  maxItems?: number;
  /** Dropzone headline (dropzone variant only). */
  dropzoneTitle?: string;
  /** Helper text under the dropzone headline (dropzone variant only). */
  hint?: string;
  /** Client-side max file size (MB). The API allows up to 100 MB. */
  maxSizeMb?: number;
  /** Extra classes for the root wrapper (e.g. `h-full` to fill a grid cell). */
  className?: string;
}

export function MediaUploader({
  mode = "single",
  accept = "image/*",
  value,
  onSuccess,
  onRemove,
  variant = "grid",
  showItems = true,
  maxItems,
  dropzoneTitle = "بارگذاری فایل",
  hint,
  maxSizeMb,
  className,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const items: MediaItem[] = value
    ? Array.isArray(value)
      ? value
      : [value]
    : [];

  // In single mode an existing item can only be removed or replaced, never added to.
  const canAddMore =
    (mode === "multiple" || items.length === 0) &&
    (!maxItems || items.length < maxItems);

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const incoming = Array.from(files).filter((file) => {
      if (!isAllowed(file, accept)) {
        toast.error(`فرمت فایل مجاز نیست (${accept}).`);
        return false;
      }
      if (maxSizeMb && file.size > maxSizeMb * 1024 * 1024) {
        toast.error(`حجم فایل نباید بیشتر از ${maxSizeMb} مگابایت باشد.`);
        return false;
      }
      return true;
    });
    if (incoming.length === 0) return;
    const remaining = maxItems
      ? Math.max(0, maxItems - items.length)
      : incoming.length;
    if (maxItems && incoming.length > remaining) {
      toast.error(`حداکثر ${maxItems} فایل مجاز است.`);
    }
    const accepted = incoming.slice(0, remaining);
    if (accepted.length === 0) return;
    setIsUploading(true);
    try {
      // Upload-first flow: one request per file so each gets its own id.
      const uploaded: MediaItem[] = [];
      for (const file of accepted) {
        const item = await mediaService.upload(file);
        uploaded.push(item);
      }
      onSuccess(mode === "single" ? uploaded[0] : uploaded);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      multiple={mode === "multiple"}
      hidden
      onChange={(e) => upload(e.target.files)}
    />
  );

  if (variant === "dropzone") {
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        {showItems &&
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-center gap-3">
                {isImage(item) ? (
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-gray-200">
                    <MediaImage
                      src={item.url}
                      alt={item.file_name || "media"}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                    <FileText className="h-5 w-5 text-gray-400" />
                  </div>
                )}
                <span className="text-sm text-gray-800" dir="auto">
                  {item.file_name || "فایل"}
                </span>
              </div>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label="حذف فایل"
                  className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}

        {canAddMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              upload(e.dataTransfer.files);
            }}
            disabled={isUploading}
            className={`flex w-full flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors disabled:opacity-50 ${
              isDragging
                ? "border-main-500 bg-main-50"
                : "border-gray-300 bg-[#f8f9fa] hover:bg-gray-50"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-200 text-gray-500">
              {isUploading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <ImageIcon className="h-6 w-6" />
              )}
            </div>
            <span className="text-sm font-bold text-gray-800">
              {dropzoneTitle}
            </span>
            {hint && <span className="text-[11px] text-gray-500">{hint}</span>}
          </button>
        )}
        {fileInput}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative h-20 w-20 overflow-hidden rounded-md border border-zinc-200"
          >
            {isImage(item) ? (
              <MediaImage
                src={item.url}
                alt={item.file_name || "media"}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gray-50 p-1 text-center">
                <FileText className="h-6 w-6 text-gray-400" />
                <span className="line-clamp-2 break-all text-[9px] leading-tight text-gray-500">
                  {item.file_name || "فایل"}
                </span>
              </div>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label="حذف تصویر"
                className="absolute left-1 top-1 hidden rounded-full bg-red-600 p-0.5 text-white transition group-hover:block"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              upload(e.dataTransfer.files);
            }}
            disabled={isUploading}
            className={`flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs text-zinc-500 transition-colors disabled:opacity-50 ${
              isDragging
                ? "border-main-500 bg-main-50"
                : "border-zinc-300 hover:border-main-500"
            }`}
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Plus className="h-5 w-5" />
                <span>افزودن</span>
              </>
            )}
          </button>
        )}
      </div>

      {fileInput}
    </div>
  );
}
