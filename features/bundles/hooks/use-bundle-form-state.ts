import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bundleFormSchema, BundleFormValues } from "../schemas/bundle.schema";
import { Bundle } from "../types/bundle.types";
import { MediaItem } from "@/features/media/types";

export function useBundleFormState(initialData?: Bundle | null) {
  const [uploadedMediaMap, setUploadedMediaMap] = useState<Record<number, MediaItem>>({});

  const formMethods = useForm<BundleFormValues>({
    resolver: zodResolver(bundleFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name ?? "",
          slug: initialData.slug ?? "",
          category_id: initialData.category?.id ?? initialData.category_id ?? 0,
          bundle_tag_ids: initialData.bundle_tags?.map((t) => t.id) ?? [],
          bundle_type: initialData.bundle_type ?? "odm",
          minimum_order_quantity: initialData.minimum_order_quantity ?? 1,
          featured_media_id: initialData.featured_image_id ?? 0,
          gallery_media_ids: initialData.gallery?.map((g) => g.id) ?? [],
          site_description: initialData.site_description ?? "",
          sale_description: initialData.sale_description ?? "",
          moq: initialData.moq ?? { level_one: 100, level_two: 500, level_three: 1000 },
          bom: initialData.bom ?? [],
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
          category_id: 0,
          bundle_tag_ids: [],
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