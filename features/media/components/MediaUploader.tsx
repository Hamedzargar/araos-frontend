"use client";

import { useRef, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { MediaItem } from "../types";
import { mediaService } from "../services/media.service";
import { MediaImage } from "@/components/ui/media-image";

interface MediaUploaderProps {
  mode?: "single" | "multiple";
  accept?: string;
  value?: MediaItem | MediaItem[] | null;
  onSuccess: (data: MediaItem | MediaItem[]) => void;
  onRemove?: (id: number) => void;
}

export function MediaUploader({
  mode = "single",
  accept = "image/*",
  value,
  onSuccess,
  onRemove,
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
  const canAddMore = mode === "multiple" || items.length === 0;

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      // Upload-first flow: one request per file so each gets its own id.
      const uploaded: MediaItem[] = [];
      for (const file of Array.from(files)) {
        const item = await mediaService.upload(file);
        uploaded.push(item);
      }
      onSuccess(mode === "single" ? uploaded[0] : uploaded);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative h-20 w-20 overflow-hidden rounded-md border border-zinc-200"
          >
            <MediaImage
              src={item.url}
              alt={item.file_name || "media"}
              fill
              sizes="80px"
              className="object-cover"
            />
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

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={mode === "multiple"}
        hidden
        onChange={(e) => upload(e.target.files)}
      />
    </div>
  );
}