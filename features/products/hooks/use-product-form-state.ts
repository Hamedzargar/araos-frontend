import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productFormSchema, ProductFormValues } from "../schemas/product.schema";
import { Product, MediaItem } from "../types/product.types";

/** Back-converts a stored kg weight into (value, unit) for the converter. */
function weightFromKg(kg?: number | null) {
  const numeric = num(kg);
  if (!numeric) {
    return {
      weight_enabled: false,
      weight_value: null as number | null,
      weight_unit: "kg",
      weight_kg: null as number | null,
    };
  }
  return {
    weight_enabled: true,
    weight_value: numeric,
    weight_unit: "kg",
    weight_kg: numeric,
  };
}

/** Coerces API values (which may arrive as numeric strings) into numbers. */
function num(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

/** Coerces a list of api ids into a numeric id (0 fallback for required selects). */
function numOrZero(value: unknown): number {
  return num(value) ?? 0;
}

export function useProductFormState(
  initialData?: Product | null,
  initialProductType?: "general" | "printed"
) {
  const [uploadedMediaMap, setUploadedMediaMap] = useState<Record<number, MediaItem>>({});

  // Legacy rows (created before size_type/has_fixed_size were persisted by the
  // API) may carry dimensions without the flags — infer them so editing an
  // unboxed printed item doesn't show empty fields and wipe the values.
  const isPrintedProduct = initialData?.product_type === "printed";
  const hasBoxDims = Boolean(
    initialData?.box_length || initialData?.box_width || initialData?.box_height
  );
  const hasSharedDims = Boolean(initialData?.length || initialData?.width);
  const isUnboxed =
    isPrintedProduct &&
    (initialData?.size_type === "unboxed" ||
      (initialData?.size_type !== "boxed" && !hasBoxDims && hasSharedDims));

  const formMethods = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialData
      ? {
          product_type: initialData.product_type === "printed" ? "printed" : "general",
          name: initialData.name ?? "",
          slug: initialData?.slug ?? "",
          category_id: numOrZero(initialData.category?.id ?? initialData.category_id),
          brand_id: num(initialData.brand?.id ?? initialData.brand_id),
          has_variations: true,
          variations: initialData.variations?.map((v) => ({ id: num(v.id) ?? undefined, name: v.name, color: v.color ?? "" })) ?? [{ name: "", color: "" }],
          suppliers_enabled: Boolean(initialData.suppliers?.length),
          suppliers: initialData.suppliers?.map((s) => ({
            id: numOrZero(s.id),
            is_primary: s.is_primary,
            inquiries_enabled: s.inquiries_enabled,
            supplier_sku: s.supplier_sku ?? "",
          })) ?? [],
          featured_media_id: numOrZero(initialData.featured_image_id),
          gallery_media_ids: (initialData.gallery ?? [])
            .map((item) => num(item.id))
            .filter((id): id is number => id != null),
          short_description: initialData.short_description ?? "",
          unit_of_measure_id: num(initialData.unit_of_measure?.id ?? initialData.unit_of_measure_id),
          ...weightFromKg(initialData.weight),
          dimensions_enabled: Boolean(initialData.length || initialData.width || initialData.height),
          length: num(initialData.length),
          width: num(initialData.width),
          height: num(initialData.height),
          material: initialData.material ?? "",
          material_uom_id: num(initialData.material_uom_id),
          has_fixed_size:
            Boolean(initialData.has_fixed_size) ||
            (isPrintedProduct && (hasBoxDims || hasSharedDims)),
          size_type:
            initialData.size_type ??
            (isUnboxed ? "unboxed" : hasBoxDims ? "boxed" : null),
          // Unboxed printed items store their dimensions in the shared
          // length/width columns — back-convert them into the box fields.
          box_length: num(
            isUnboxed
              ? (initialData.length ?? initialData.box_length)
              : initialData.box_length
          ),
          box_width: num(
            isUnboxed
              ? (initialData.width ?? initialData.box_width)
              : initialData.box_width
          ),
          box_height: num(initialData.box_height),
          storage_info: initialData.storage_info ?? "",
          has_expiration: Boolean(initialData.has_expiration),
          needs_serial: Boolean(initialData.needs_serial),
          can_be_branded: Boolean(initialData.is_customizable),
          has_files: Boolean(initialData.files?.length),
          files: initialData.files?.map((f) => ({
            media_id: numOrZero(f.id),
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
    if (
      initialData?.featured_image_id != null &&
      num(initialData.featured_image_id) === featuredMediaId &&
      existingUrl
    ) {
      return { id: featuredMediaId, url: existingUrl };
    }
    return uploadedMediaMap[featuredMediaId] || null;
  }, [featuredMediaId, initialData, uploadedMediaMap]);

  const galleryValues: MediaItem[] = useMemo(() => {
    return galleryMediaIds
      .map((id) => {
        const existing = initialData?.gallery?.find((item) => num(item.id) === id);
        if (existing) return { id, url: existing.url };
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