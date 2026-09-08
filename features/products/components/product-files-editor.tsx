"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { ProductFormValues } from "../schemas/product.schema";
import { MediaItem } from "../types/product.types";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { mediaService } from "@/features/media/services/media.service";

export interface ExistingProductFile {
  media_id: number;
  url: string;
  title?: string | null;
  reupload_on_replacement: boolean;
}

interface ProductFilesEditorProps {
  formMethods: UseFormReturn<ProductFormValues>;
  /** Box title (differs per type). */
  title: string;
  /** Radio question (differs per type). */
  question: string;
  uploadedMediaMap: Record<number, MediaItem>;
  setUploadedMediaMap: React.Dispatch<React.SetStateAction<Record<number, MediaItem>>>;
  existingFiles: ExistingProductFile[];
}

export function ProductFilesEditor({
  formMethods,
  title,
  question,
  uploadedMediaMap,
  setUploadedMediaMap,
  existingFiles,
}: ProductFilesEditorProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "files",
  });
  const enabled = watch("has_files");

  const deleteIfUnused = (id: number) => {
    if (uploadedMediaMap[id]) {
      mediaService.delete(id).catch(() => undefined);
      setUploadedMediaMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>

      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-600 dark:text-gray-400">{question}</span>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="radio"
            name="product-has-files"
            checked={!enabled}
            onChange={() => setValue("has_files", false, { shouldDirty: true })}
            className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          خیر
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="radio"
            name="product-has-files"
            checked={enabled}
            onChange={() => setValue("has_files", true, { shouldDirty: true })}
            className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          بله
        </label>
      </div>

      {enabled && (
        <div className="space-y-3">
          {fields.map((field, index) => {
            const mediaId = watch(`files.${index}.media_id`);
            const uploaded = mediaId ? uploadedMediaMap[mediaId] : undefined;
            const existing = existingFiles.find((f) => f.media_id === mediaId);
            const preview: MediaItem | null =
              uploaded ??
              (existing
                ? { id: existing.media_id, url: existing.url, file_name: existing.title ?? undefined }
                : null);

            return (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-3 rounded-md border border-gray-100 p-3 sm:grid-cols-12 dark:border-zinc-700/60"
              >
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">نام فایل</label>
                  <input
                    {...register(`files.${index}.title`)}
                    placeholder="مثلاً: فایل چاپ بنر"
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">بارگذاری فایل</label>
                  <MediaUploader
                    mode="single"
                    value={preview}
                    onSuccess={(data) => {
                      const item = Array.isArray(data) ? data[0] : (data as MediaItem);
                      if (item?.id) {
                        setUploadedMediaMap((prev) => ({ ...prev, [item.id]: item }));
                        setValue(`files.${index}.media_id`, item.id, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }
                    }}
                    onRemove={() => {
                      if (mediaId) deleteIfUnused(mediaId);
                      setValue(`files.${index}.media_id`, 0, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="حذف فایل"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => append({ media_id: 0, title: "", reupload_on_replacement: false })}
            className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            افزودن فایل
          </button>
        </div>
      )}
    </div>
  );
}