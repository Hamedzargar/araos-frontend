"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { BUNDLE_QUERY_KEYS, useBundle, useBundleMutations, useBundleProductOptions } from "../hooks/use-bundles";
import type { BundleFormValues } from "../schemas/bundle.schema";
import type { BomItem, BomProduct } from "../types/bundle.types";
import { BundleForm } from "./bundle-form";
import { useBundleCategories } from "@/features/bundle-categories/hooks/use-bundle-categories";
import { useBundleTags } from "@/features/reference-data/hooks/use-reference-data";
import { treeToOptions } from "@/lib/tree-options";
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
  const { data: productOptionsData, isLoading: isLoadingProductOptions } =
    useBundleProductOptions({ per_page: 1000 });
  const { data: categoriesData } = useBundleCategories({ tree: true });
  const { data: tagsData } = useBundleTags();

  const categoryOptions = useMemo(
    () => treeToOptions(categoriesData?.data ?? []),
    [categoriesData]
  );
  const tagOptions = useMemo(
    () => (tagsData?.data ?? []).map((t) => ({ value: t.id, label: t.name })),
    [tagsData]
  );

  const productOptions: ProductOption[] = useMemo(
    () =>
      (productOptionsData?.data ?? []).map((p) => ({
        value: p.id,
        label: p.name,
        product: {
          id: p.id,
          name: p.name,
          product_type: p.product_type ?? "general",
          unit_of_measure: p.unit_of_measure ?? null,
          is_brandable: !!p.is_brandable,
          has_files: p.has_files,
          featured_image: p.featured_image ?? null,
          featured_image_id: p.featured_image_id ?? null,
        },
      })),
    [productOptionsData]
  );

  // BOM products must be non-brandable (flows/10-bundles.md).
  const bomProductOptions = useMemo(
    () => productOptions.filter((option) => !option.product.is_brandable),
    [productOptions]
  );

  // The bundle detail returns each BOM/branding product with only its variation
  // name; the product-options endpoint returns the full "parent - variation"
  // name. Enrich the loaded bundle so edit rows match newly-added rows.
  const enrichedBundle = useMemo(() => {
    if (!bundle) return bundle;
    const nameById = new Map(
      (productOptionsData?.data ?? []).map((p) => [p.id, p.name])
    );
    const withName = (product?: BomProduct | null) =>
      product
        ? { ...product, name: nameById.get(product.id) ?? product.name }
        : product;
    const enrichBom = (items: BomItem[]): BomItem[] =>
      items.map((item) => ({
        ...item,
        product: withName(item.product),
        alternatives: item.alternatives?.map((alt) => ({
          ...alt,
          product: withName(alt.product),
        })),
        children: item.children ? enrichBom(item.children) : item.children,
      }));
    return {
      ...bundle,
      bom: bundle.bom ? enrichBom(bundle.bom) : bundle.bom,
      brandings: bundle.brandings?.map((b) => ({
        ...b,
        product: withName(b.product),
      })),
    };
  }, [bundle, productOptionsData]);

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
    router.push("/dashboard/bundles");
  };

  const handleSubmit = (values: BundleFormValues) => {
    if (isEditMode) {
      updateMutation.mutate(
        { id: bundleId!, payload: values },
        {
          onSuccess: () => {
            toast.success("باندل با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("باندل با موفقیت ایجاد شد");
          afterSaved();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEditMode && (isLoadingBundle || isLoadingProductOptions)) {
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
        initialData={isEditMode ? (enrichedBundle ?? null) : null}
        categories={categoryOptions}
        bundleTags={tagOptions}
        productOptions={bomProductOptions}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}