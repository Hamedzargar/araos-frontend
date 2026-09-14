import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productFormSchema, ProductFormValues } from "../schemas/product.schema";
import { Product, MediaItem } from "../types/product.types";

/** Back-converts a stored kg weight into (value, unit) for the converter. */
function weightFromKg(kg?: number | null) {
  if (!kg) return { weight_enabled: false, weight_value: null as number | null, weight_unit: "kg" };
  return { weight_enabled: true, weight_value: kg, weight_unit: "kg" };
}

export function useProductFormState(
  initialData?: Product | null,
  initialProductType?: "general" | "printed"
) {
  const [uploadedMediaMap, setUploadedMediaMap] = useState<Record<number, MediaItem>>({});

  const formMethods = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialData
      ? {
          product_type: initialData.product_type === "printed" ? "printed" : "general",
          name: initialData.name ?? "",
          slug: initialData?.slug ?? "",
          category_id: initialData.category?.id ?? initialData.category_id ?? 0,
          brand_id: initialData.brand?.id ?? initialData.brand_id ?? null,
          has_variations: true,
          variations: initialData.variations?.map((v) => ({ id: v.id, name: v.name, color: v.color ?? "" })) ?? [{ name: "", color: "" }],
          suppliers_enabled: Boolean(initialData.suppliers?.length),
          suppliers: initialData.suppliers?.map((s) => ({
            id: s.id,
            is_primary: s.is_primary,
            inquiries_enabled: s.inquiries_enabled,
            supplier_sku: s.supplier_sku ?? "",
          })) ?? [],
          featured_media_id: initialData.featured_image_id ?? 0,
          gallery_media_ids: initialData.gallery?.map((item) => item.id) ?? [],
          short_description: initialData.short_description ?? "",
          unit_of_measure_id: initialData.unit_of_measure?.id ?? initialData.unit_of_measure_id ?? null,
          ...weightFromKg(initialData.weight),
          dimensions_enabled: Boolean(initialData.length || initialData.width || initialData.height),
          length: initialData.length ?? null,
          width: initialData.width ?? null,
          height: initialData.height ?? null,
          material: initialData.material ?? "",
          material_uom_id: initialData.material_uom_id ?? null,
          has_fixed_size: Boolean(initialData.has_fixed_size),
          size_type: initialData.size_type ?? null,
          box_length: initialData.box_length ?? null,
          box_width: initialData.box_width ?? null,
          box_height: initialData.box_height ?? null,
          storage_info: initialData.storage_info ?? "",
          has_expiration: Boolean(initialData.has_expiration),
          needs_serial: Boolean(initialData.needs_serial),
          can_be_branded: Boolean(initialData.is_customizable),
          has_files: Boolean(initialData.files?.length),
          files: initialData.files?.map((f) => ({
            media_id: f.id,
            title: f.title ?? "",
            reupload_on_replacement: f.reupload_on_replacement,
          })) ?? [],
          is_active: initialData.is_active ?? true,
          is_customizable: Boolean(initialData.is_customizable),
        }
      : {
          product_type: initialProductType ?? "general",
          name: "",
          slug: "",
          category_id: 0,
          brand_id: null,
          has_variations: true,
          variations: [{ name: "", color: "" }],
          suppliers_enabled: false,
          suppliers: [],
          featured_media_id: 0,
          gallery_media_ids: [],
          short_description: "",
          unit_of_measure_id: null,
          weight_enabled: false,
          weight_value: null,
          weight_unit: "kg",
          weight_kg: null,
          dimensions_enabled: false,
          length: null,
          width: null,
          height: null,
          material: "",
          material_uom_id: null,
          has_fixed_size: false,
          size_type: null,
          box_length: null,
          box_width: null,
          box_height: null,
          storage_info: "",
          has_expiration: false,
          needs_serial: false,
          can_be_branded: false,
          has_files: false,
          files: [],
          is_active: true,
          is_customizable: false,
        },
  });

  const { watch } = formMethods;
  const featuredMediaId = watch("featured_media_id");
  const galleryMediaIds = watch("gallery_media_ids") || [];

  const featuredImageValue: MediaItem | null = useMemo(() => {
    if (!featuredMediaId) return null;
    const existingUrl = initialData?.featured_image;
    if (initialData?.featured_image_id === featuredMediaId && existingUrl) {
      return { id: featuredMediaId, url: existingUrl };
    }
    return uploadedMediaMap[featuredMediaId] || null;
  }, [featuredMediaId, initialData, uploadedMediaMap]);

  const galleryValues: MediaItem[] = useMemo(() => {
    return galleryMediaIds
      .map((id) => {
        const existing = initialData?.gallery?.find((item) => item.id === id);
        if (existing) return { id: existing.id, url: existing.url };
        return uploadedMediaMap[id] || null;
      })
      .filter((item): item is MediaItem => item !== null);
  }, [galleryMediaIds, initialData, uploadedMediaMap]);

  return {
    formMethods,
    featuredImageValue,
    galleryValues,
    uploadedMediaMap,
    setUploadedMediaMap,
  };
}