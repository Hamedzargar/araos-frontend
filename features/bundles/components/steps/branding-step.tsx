"use client";

import { useMemo } from "react";
import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { useBundleProductOptions } from "../../hooks/use-bundles";
import { MediaItem } from "@/features/media/types";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { mediaService } from "@/features/media/services/media.service";
import {
  canDeleteMedia,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

interface BrandingStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  uploadedMediaMap: Record<number, MediaItem>;
  setUploadedMediaMap: React.Dispatch<React.SetStateAction<Record<number, MediaItem>>>;
}

export function BrandingStep({ formMethods, uploadedMediaMap, setUploadedMediaMap }: BrandingStepProps) {
  const { control, register, setValue, watch } = formMethods;
  const { fields, append, remove } = useFieldArray({ control, name: "brandings" });
  const { data: permissions } = usePermissions();
  const canDeleteMediaFiles = canDeleteMedia(permissions);

  const { data: brandableData, isLoading: isLoadingBrandable } = useBundleProductOptions({
    is_brandable: true,
    per_page: 1000,
  });

  const brandableProducts = useMemo(
    () => (brandableData?.data ?? []).map((p) => ({ value: p.id, label: p.name })),
    [brandableData]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">برندینگ</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            محصولات دارای قابلیت برندینگ از سرور بارگذاری می‌شوند
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            append({ product_id: 0, width: 0, height: 0, mockup_media_id: 0, description: "" })
          }
          className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          افزودن برندینگ
        </button>
      </div>

      {fields.length === 0 && (
        <p className="rounded-md border border-dashed border-gray-300 p-6 text-center text-xs text-gray-400">
          هیچ ردیف برندینگی ثبت نشده است.
        </p>
      )}

      {fields.map((field, index) => {
        const productId = watch(`brandings.${index}.product_id`);
        const mockupId = watch(`brandings.${index}.mockup_media_id`);
        const mockupUrl = watch(`brandings.${index}.mockup_url`);
        const mockupValue: MediaItem | null = mockupId
          ? uploadedMediaMap[mockupId] ??
            (mockupUrl ? { id: mockupId, url: mockupUrl } : null)
          : null;

        return (
          <div key={field.id} className="space-y-3 rounded-lg border border-gray-200 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                label="نوع برندینگ *"
                htmlFor={`branding-type-${index}`}
                error={formMethods.formState.errors.brandings?.[index]?.product_id?.message}
              >
                <Select
                  instanceId={`branding-type-${index}`}
                  placeholder="انتخاب محصول قابل برندینگ..."
                  noOptionsMessage={
                    isLoadingBrandable ? "در حال بارگذاری..." : "محصول قابل برندینگی یافت نشد"
                  }
                  options={brandableProducts}
                  value={brandableProducts.find((o) => o.value === productId) ?? null}
                  onChange={(opt) =>
                    setValue(`brandings.${index}.product_id`, opt?.value ?? 0, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                />
              </FormField>
              <FormField
                label="طول (cm) *"
                htmlFor={`branding-width-${index}`}
                error={formMethods.formState.errors.brandings?.[index]?.width?.message}
              >
                <Input
                  id={`branding-width-${index}`}
                  type="number"
                  dir="ltr"
                  {...register(`brandings.${index}.width`, { valueAsNumber: true })}
                />
              </FormField>
              <FormField
                label="عرض (cm) *"
                htmlFor={`branding-height-${index}`}
                error={formMethods.formState.errors.brandings?.[index]?.height?.message}
              >
                <Input
                  id={`branding-height-${index}`}
                  type="number"
                  dir="ltr"
                  {...register(`brandings.${index}.height`, { valueAsNumber: true })}
                />
              </FormField>
            </div>

            <FormField
              label="تصویر موکاپ *"
              htmlFor={`branding-mockup-${index}`}
              error={formMethods.formState.errors.brandings?.[index]?.mockup_media_id?.message}
            >
              <MediaUploader
                mode="single"
                accept="image/*"
                value={mockupValue}
                onSuccess={(data) => {
                  const item = Array.isArray(data) ? data[0] : (data as MediaItem);
                  if (item?.id) {
                    setUploadedMediaMap((prev) => ({ ...prev, [item.id]: item }));
                    setValue(`brandings.${index}.mockup_media_id`, item.id, {
                      shouldDirty: true,
                    });
                    setValue(`brandings.${index}.mockup_url`, item.url, {
                      shouldDirty: true,
                    });
                  }
                }}
                onRemove={() => {
                  if (mockupId && uploadedMediaMap[mockupId] && canDeleteMediaFiles) {
                    mediaService.delete(mockupId).catch(() => undefined);
                  }
                  setValue(`brandings.${index}.mockup_media_id`, 0, { shouldDirty: true });
                  setValue(`brandings.${index}.mockup_url`, null, { shouldDirty: true });
                }}
              />
            </FormField>

            <FormField label="توضیحات تکمیلی" htmlFor={`branding-desc-${index}`}>
              <Textarea
                id={`branding-desc-${index}`}
                rows={2}
                {...register(`brandings.${index}.description`)}
              />
            </FormField>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => remove(index)}
                className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                حذف ردیف
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}