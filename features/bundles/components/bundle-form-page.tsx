"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { BUNDLE_QUERY_KEYS, useBundle, useBundleMutations } from "../hooks/use-bundles";
import type { BundleFormValues } from "../schemas/bundle.schema";
import { BundleForm } from "./bundle-form";
import { useProducts } from "@/features/products/hooks/use-products";
import { useProductCategories } from "@/features/product-categories/hooks/use-product-categories";
import { useBundleTags } from "@/features/reference-data/hooks/use-reference-data";
import type { ProductOption } from "./bom-item-modal";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

export function BundleFormPage({ bundleId }: { bundleId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { createBundle: createMutation, updateBundle: updateMutation } =
    useBundleMutations();
  const isEditMode = typeof bundleId === "number";

  const { data: bundle, isLoading: isLoadingBundle } = useBundle(bundleId ?? 0);
  const { data: productsData } = useProducts({ per_page: 1000 });
  const { data: categoriesData } = useProductCategories();
  const { data: tagsData } = useBundleTags();

  const categoryOptions = useMemo(
    () => (categoriesData?.data ?? []).map((c) => ({ value: c.id, label: c.name })),
    [categoriesData]
  );
  const tagOptions = useMemo(
    () => (tagsData?.data ?? []).map((t) => ({ value: t.id, label: t.name })),
    [tagsData]
  );

  const productOptions: ProductOption[] = useMemo(
    () =>
      (productsData?.data ?? []).map((p) => ({
        value: p.id,
        label: p.name,
        product: {
          id: p.id,
          name: p.name,
          product_type: p.product_type ?? "general",
          unit_of_measure: p.unit_of_measure ?? null,
          can_be_branded: !!p.is_customizable,
          is_customizable: !!p.is_customizable,
          featured_image: p.featured_image ?? null,
          featured_image_id: p.featured_image_id ?? null,
        },
      })),
    [productsData]
  );

  const afterSaved = (id: number) => {
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
    if (isEditMode) {
      router.push(`/dashboard/bundles/${id}`);
    } else {
      router.push(`/dashboard/bundles/${id}/edit`);
    }
  };

  const handleSubmit = (values: BundleFormValues) => {
    if (isEditMode) {
      updateMutation.mutate(
        { id: bundleId!, payload: values },
        {
          onSuccess: (updated) => {
            toast.success("باندل با موفقیت بروزرسانی شد");
            afterSaved(updated?.id ?? bundleId!);
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: (created) => {
          toast.success("باندل با موفقیت ایجاد شد");
          afterSaved((created as { id?: number })?.id ?? 0);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEditMode && isLoadingBundle) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          isEditMode
            ? `مدیریت باندل: ${bundle?.name ?? ""}`
            : "افزودن باندل جدید"
        }
        description={
          isEditMode
            ? "اطلاعات، ساختار BOM، بریف، برندینگ و اطلاعات تکمیلی باندل"
            : "مراحل را به‌ترتیب طی کنید و در پایان باندل را منتشر کنید"
        }
      />

      <BundleForm
        initialData={isEditMode ? (bundle ?? null) : null}
        categories={categoryOptions}
        bundleTags={tagOptions}
        productOptions={productOptions}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}