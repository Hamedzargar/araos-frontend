"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { PRODUCT_QUERY_KEYS, useProduct, useProducts, useProductMutations } from "../hooks/use-products";
import { productService } from "../services/product.service";
import type { ProductFormValues } from "../schemas/product.schema";
import { Product } from "../types/product.types";
import { ProductForm } from "./product-form";
import { ProductTypeModal } from "./product-type-modal";
import { useProductCategories } from "@/features/product-categories/hooks/use-product-categories";
import { useColors } from "@/features/colors/hooks/use-colors";
import type { ColorSelectOption } from "@/features/colors/types";
import {
  useBrands,
  useUnitOfMeasures,
} from "@/features/reference-data/hooks/use-reference-data";
import { treeToOptions } from "@/lib/tree-options";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function ProductFormPage({ productId }: { productId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { createProduct: createMutation, updateProduct: updateMutation } =
    useProductMutations();
  const isEditMode = typeof productId === "number";

  const [selectedType, setSelectedType] = useState<"general" | "printed" | null>(null);
  const [typeModalOpen, setTypeModalOpen] = useState(!isEditMode);

  const { data: product, isLoading: isLoadingProduct } = useProduct(
    productId ?? 0
  );
  const { data: variationsData, isLoading: isLoadingVariations } = useProducts(
    isEditMode ? { parent_id: productId!, per_page: 1000 } : undefined,
    isEditMode
  );
  const { data: categoriesData } = useProductCategories({ tree: true });
  const { data: brandsData } = useBrands({ tree: true });
  const { data: uomsData } = useUnitOfMeasures();
  const { data: colorsData } = useColors({ is_active: true, per_page: 1000 });

  const toOptions = (rows: Array<{ id: number | string; name: string }>) =>
    rows.map((row) => ({ value: Number(row.id), label: row.name }));

  const categoryOptions = useMemo(
    () => treeToOptions(categoriesData?.data ?? []),
    [categoriesData]
  );
  const brandOptions = useMemo(
    () => treeToOptions(brandsData?.data ?? []),
    [brandsData]
  );
  const uomOptions = useMemo(() => toOptions(uomsData?.data ?? []), [uomsData]);
  const colorOptions: ColorSelectOption[] = useMemo(
    () =>
      (colorsData?.data ?? []).map((color) => ({
        value: color.id,
        label: color.name,
        hex: color.hex,
      })),
    [colorsData]
  );

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
    router.push("/dashboard/products");
  };

  /** Syncs the products-with-parent-id variations after the main product saved. */
  const syncVariations = async (mainId: number, values: ProductFormValues) => {
    if (!values.has_variations) return;
    const asNumber = (id: unknown) => (id == null ? NaN : Number(id));
    const original = (variationsData?.data ?? [])
      .map((v) => asNumber(v.id))
      .filter((id) => !Number.isNaN(id));
    const submitted = values.variations ?? [];
    const submittedIds = submitted
      .map((v) => asNumber(v.id))
      .filter((id) => !Number.isNaN(id));

    // Remove variations that were deleted in the form.
    await Promise.all(
      original
        .filter((id) => !submittedIds.includes(id))
        .map((id) => productService.deleteVariation(id).catch(() => undefined))
    );

    // Create new + update existing.
    await Promise.all(
      submitted.map((v) => {
        const id = asNumber(v.id);
        return Number.isNaN(id)
          ? productService.createVariation(mainId, { name: v.name, color_id: v.color_id }).catch((e) => {
              toast.error(`ایجاد مدل «${v.name}» ناموفق بود: ${getErrorMessage(e)}`);
            })
          : productService.updateVariation(id, { name: v.name, color_id: v.color_id }).catch((e) => {
              toast.error(`بروزرسانی مدل «${v.name}» ناموفق بود: ${getErrorMessage(e)}`);
            });
      })
    );
  };

  const handleSubmit = async (values: ProductFormValues) => {
    const mainPayload = { ...values, is_active: true };
    if (isEditMode) {
      updateMutation.mutate(
        { id: productId!, payload: mainPayload },
        {
          onSuccess: async (updated) => {
            toast.success("محصول با موفقیت بروزرسانی شد");
            await syncVariations((updated as Product)?.id ?? productId!, values);
            afterSaved();
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createMutation.mutate(mainPayload, {
        onSuccess: async (created) => {
          toast.success("محصول با موفقیت ایجاد شد");
          const newId = (created as Product)?.id ?? 0;
          await syncVariations(newId, values);
          afterSaved();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEditMode && (isLoadingProduct || isLoadingVariations)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  const effectiveType =
    initialTypeForCreate(selectedType, isEditMode, product?.product_type) ?? "general";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          isEditMode
            ? `ویرایش محصول: ${product?.name ?? ""}`
            : `افزودن محصول ${effectiveType === "printed" ? "چاپی" : "غیر چاپی"}`
        }
        description={
          isEditMode
            ? "فرایند افزودن همانند ایجاد است — مراحل را طی کنید"
            : "مراحل را به‌ترتیب طی کنید و در پایان محصول را منتشر کنید"
        }
      />

      {!isEditMode && (
        <ProductTypeModal
          open={typeModalOpen}
          onClose={() => {
            setTypeModalOpen(false);
            router.push("/dashboard/products");
          }}
          onSelect={(type) => {
            setSelectedType(type);
            setTypeModalOpen(false);
          }}
        />
      )}

      {(!isEditMode ? selectedType : true) && (
        <ProductForm
          initialData={isEditMode ? (product ?? null) : null}
          initialProductType={isEditMode ? undefined : (selectedType ?? "general")}
          initialVariations={variationsData?.data ?? []}
          categories={categoryOptions}
          brands={brandOptions}
          unitOfMeasures={uomOptions}
          colors={colorOptions}
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}

/** Resolves the type to display for edit/create. */
function initialTypeForCreate(
  selected: "general" | "printed" | null,
  isEdit: boolean,
  productType?: string | null
): "general" | "printed" | null {
  if (isEdit) return productType === "printed" ? "printed" : "general";
  return selected;
}