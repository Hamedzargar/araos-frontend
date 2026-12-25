import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bundleFormSchema, BundleFormValues } from "../schemas/bundle.schema";
import { Bundle, BomItem } from "../types/bundle.types";
import { MediaItem } from "@/features/media/types";

/**
 * Coerces API BOM rows into the shape the form schema expects. The API returns
 * decimal columns as strings ("1.0000") and nullable enums as "" — both fail
 * Zod's number/enum validators and block the BOM step on edit.
 */
function normalizeBomItem(item: BomItem): BomItem {
  return {
    ...item,
    product_id: Number(item.product_id),
    parent_id: item.parent_id ?? null,
    quantity: Number(item.quantity),
    check_mode: item.check_mode === "mandatory" ? "mandatory" : "normal",
    is_changeable: Boolean(item.is_changeable),
    change_type: item.change_type || null,
    alternatives: (item.alternatives ?? []).map((a) => ({
      ...a,
      product_id: Number(a.product_id),
      quantity: Number(a.quantity),
    })),
    children: (item.children ?? []).map(normalizeBomItem),
  };
}

export function useBundleFormState(initialData?: Bundle | null) {
  const [uploadedMediaMap, setUploadedMediaMap] = useState<Record<number, MediaItem>>({});

  const formMethods = useForm<BundleFormValues>({
    resolver: zodResolver(bundleFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name ?? "",
          slug: initialData.slug ?? "",
          bundle_category_id: initialData.bundle_category?.id ?? initialData.bundle_category_id ?? 0,
          bundle_tag_ids: initialData.tags?.map((t) => t.id) ?? [],
          // sady: نشان‌های انتخاب‌شده محصول در حالت ویرایش
          bundle_badge_ids: initialData.badges?.map((b) => b.id) ?? [],
          bundle_type: initialData.bundle_type ?? "odm",
          minimum_order_quantity: initialData.minimum_order_quantity ?? 1,
          featured_media_id: initialData.featured_image_id ?? 0,
          gallery_media_ids: initialData.gallery?.map((g) => g.id) ?? [],
          site_description: initialData.site_description ?? "",
          sale_description: initialData.sale_description ?? "",
          moq: initialData.moq
            ? {
                // سطح ۱ is the same as حداقل مقدار سفارش (MOQ) — MOQ wins.
                level_one: Number(
                  initialData.minimum_order_quantity ?? initialData.moq.level_one
                ),
                level_two: Number(initialData.moq.level_two),
                level_three: Number(initialData.moq.level_three),
              }
            : { level_one: 100, level_two: 500, level_three: 1000 },
          bom: (initialData.bom ?? []).map(normalizeBomItem),
          brief_gallery_media_ids: initialData.brief_gallery?.map((g) => g.id) ?? [],
          brief_description: initialData.brief_description ?? "",
          brandings:
            initialData.brandings?.map((b) => ({
              id: b.id,
              product_id: b.product_id,
              product: b.product ?? undefined,
              width: b.width ?? 0,
              height: b.height ?? 0,
              mockup_media_id: b.mockup_media_id ?? 0,
              mockup_url: b.mockup_url ?? null,
              description: b.description ?? "",
            })) ?? [],
          is_active: initialData.is_active ?? true,
          is_archived: initialData.is_archived ?? false,
        }
      : {
          name: "",
          slug: "",
          bundle_category_id: 0,
          bundle_tag_ids: [],
          bundle_badge_ids: [],
          bundle_type: "odm",
          minimum_order_quantity: 1,
          featured_media_id: 0,
          gallery_media_ids: [],
          site_description: "",
          sale_description: "",
          moq: { level_one: 100, level_two: 500, level_three: 1000 },
          bom: [],
          brief_gallery_media_ids: [],
          brief_description: "",
          brandings: [],
          is_active: true,
          is_archived: false,
        },
  });

  const { watch } = formMethods;
  const featuredMediaId = watch("featured_media_id");
  const galleryMediaIds = watch("gallery_media_ids") || [];
  const briefGalleryMediaIds = watch("brief_gallery_media_ids") || [];

  const featuredImageValue: MediaItem | null = useMemo(() => {
    if (!featuredMediaId) return null;
    const existingUrl = initialData?.featured_image;
    if (initialData?.featured_image_id === featuredMediaId && existingUrl) {
      return { id: featuredMediaId, url: existingUrl };
    }
    return uploadedMediaMap[featuredMediaId] || null;
  }, [featuredMediaId, initialData, uploadedMediaMap]);

  const galleryValues: MediaItem[] = useMemo(
    () =>
      galleryMediaIds
        .map((id) => {
          const existing = initialData?.gallery?.find((g) => g.id === id);
          if (existing) return { id: existing.id, url: existing.url };
          return uploadedMediaMap[id] || null;
        })
        .filter((item): item is MediaItem => item !== null),
    [galleryMediaIds, initialData, uploadedMediaMap]
  );

  const briefGalleryValues: MediaItem[] = useMemo(
    () =>
      briefGalleryMediaIds
        .map((id) => {
          const existing = initialData?.brief_gallery?.find((g) => g.id === id);
          if (existing) return { id: existing.id, url: existing.url };
          return uploadedMediaMap[id] || null;
        })
        .filter((item): item is MediaItem => item !== null),
    [briefGalleryMediaIds, initialData, uploadedMediaMap]
  );

  return {
    formMethods,
    featuredImageValue,
    galleryValues,
    briefGalleryValues,
    uploadedMediaMap,
    setUploadedMediaMap,
  };
}