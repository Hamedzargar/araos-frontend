"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { ProductFormValues } from "../schemas/product.schema";
import { MediaItem } from "../types/product.types";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { mediaService } from "@/features/media/services/media.service";
import {
  canDeleteMedia,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";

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
  const { control, register, setValue, getValues, watch, clearErrors } = formMethods;
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "files",
  });
  const enabled = watch("has_files");
  const { data: permissions } = usePermissions();
  const canDeleteMediaFiles = canDeleteMedia(permissions);

  const deleteIfUnused = (id: number) => {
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
  };

  // toggling back to "خیر" must drop any rows (and their errors) so stale
  // inputs don't keep failing validation.
  const handleHasFilesChange = (next: boolean) => {
    setValue("has_files", next, { shouldDirty: true });
    if (next) return;
    fields.forEach((_, index) => {
      const id = getValues(`files.${index}.media_id`);
      if (id) deleteIfUnused(id);
    });
    replace([]);
    clearErrors("files");
  };

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>

      {/* Array-level error (e.g., "at least 1 file required when enabled") */}
      {formMethods.formState.errors.files && (
        <p className="text-sm text-red-500 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {formMethods.formState.errors.files.message}
        </p>
      )}

      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-600">{question}</span>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input
            type="radio"
            name="product-has-files"
            checked={!enabled}
            onChange={() => handleHasFilesChange(false)}
            className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          خیر
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input
            type="radio"
            name="product-has-files"
            checked={enabled}
            onChange={() => handleHasFilesChange(true)}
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
                className="grid grid-cols-1 gap-3 rounded-md border border-gray-100 p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs text-gray-600">نام فایل *</label>
                  <input
                    {...register(`files.${index}.title`)}
                    placeholder="مثلاً: فایل چاپ بنر"
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                  {formMethods.formState.errors.files?.[index]?.title && (
                    <p className="text-xs text-red-500 mt-1">{formMethods.formState.errors.files[index].title.message}</p>
                  )}
                </div>
                <div className="sm:col-span-7">
                  <label className="mb-1 block text-xs text-gray-600">بارگذاری فایل *</label>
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
                  {formMethods.formState.errors.files?.[index]?.media_id && (
                    <p className="text-xs text-red-500 mt-1">{formMethods.formState.errors.files[index].media_id.message}</p>
                  )}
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