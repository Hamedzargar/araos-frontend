"use client";

import { toast } from "react-toastify";
import { ProductFormValues } from "../schemas/product.schema";
import { Product, ProductCategorySelectOption, MediaItem } from "../types/product.types";
import type { ColorSelectOption } from "@/features/colors/types";
import { useProductFormState } from "../hooks/use-product-form-state";
import { mediaService } from "@/features/media/services/media.service";
import {
  canDeleteMedia,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { ProductWizard } from "./product-wizard";

interface ProductFormProps {
  initialData?: Product | null;
  initialProductType?: "general" | "printed";
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  unitOfMeasures: ProductCategorySelectOption[];
  colors: ColorSelectOption[];
  depotWarehouses: ProductCategorySelectOption[];
  onSubmit: (values: ProductFormValues) => void;
  isLoading?: boolean;
  readOnly?: boolean;
}

export function ProductForm({
  initialData,
  initialProductType,
  categories,
  brands,
  unitOfMeasures,
  colors,
  depotWarehouses,
  onSubmit,
  isLoading,
  readOnly = false,
}: ProductFormProps) {
  const {
    formMethods,
    featuredImageValue,
    galleryValues,
    uploadedMediaMap,
    setUploadedMediaMap,
  } = useProductFormState(initialData, initialProductType);

  const isPrinted =
    (formMethods.getValues("product_type") ?? initialData?.product_type ?? initialProductType) ===
    "printed";

  const setValue = formMethods.setValue;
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

  const onFeaturedSuccess = (item: MediaItem) => {
    const id = Number(item.id);
    setUploadedMediaMap((prev) => ({ ...prev, [id]: item }));
    setValue("featured_media_id", id, { shouldDirty: true, shouldValidate: true });
  };
  const onFeaturedRemove = () => {
    if (featuredImageValue) deleteIfUnused(Number(featuredImageValue.id));
    setValue("featured_media_id", 0, { shouldDirty: true, shouldValidate: true });
  };
  const onGalleryAdd = (items: MediaItem[]) => {
    setUploadedMediaMap((prev) => {
      const next = { ...prev };
      items.forEach((item) => {
        const id = Number(item.id);
        if (id) next[id] = item;
      });
      return next;
    });
    const current = formMethods.getValues("gallery_media_ids") ?? [];
    const newIds = items
      .map((item) => Number(item.id))
      .filter((id) => Number.isFinite(id) && id > 0);
    setValue("gallery_media_ids", [...current, ...newIds], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  const onGalleryRemove = (id: number) => {
    deleteIfUnused(Number(id));
    const current = formMethods.getValues("gallery_media_ids") ?? [];
    setValue(
      "gallery_media_ids",
      current.filter((itemId) => itemId !== id),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const handlePublish = () => {
    formMethods
      .handleSubmit(onSubmit, () => {
        toast.error("لطفا تمام فیلدهای ضروری را تکمیل کنید");
      })()
      .catch(() => undefined);
  };

  return (
    <div className="text-right" dir="rtl">
      <ProductWizard
        formMethods={formMethods}
        isPrinted={isPrinted}
        isLoading={isLoading}
        categories={categories}
        brands={brands}
        unitOfMeasures={unitOfMeasures}
        colors={colors}
        depotWarehouses={depotWarehouses}
        featuredImageValue={featuredImageValue}
        galleryValues={galleryValues}
        uploadedMediaMap={uploadedMediaMap}
        setUploadedMediaMap={setUploadedMediaMap}
        existingFiles={
          (initialData?.files ?? []).map((f) => ({
            media_id: Number(f.id),
            url: f.url,
            title: f.title ?? null,
            reupload_on_replacement: f.reupload_on_replacement,
          })) ?? []
        }
        onFeaturedSuccess={onFeaturedSuccess}
        onFeaturedRemove={onFeaturedRemove}
        onGalleryAdd={onGalleryAdd}
        onGalleryRemove={onGalleryRemove}
        onPublish={handlePublish}
        readOnly={readOnly}
      />
    </div>
  );
}