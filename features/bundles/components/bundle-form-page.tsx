"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { getApiFieldErrors } from "@/lib/api-error";
import {
  canCreateBundle,
  canManageBundleRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { BUNDLE_QUERY_KEYS, useBundle, useBundleMutations, useBundleProductOptions } from "../hooks/use-bundles";
import type { BundleFormValues } from "../schemas/bundle.schema";
import type { BomItem, BomProduct } from "../types/bundle.types";
import { BundleForm } from "./bundle-form";
import { useBundleCategories } from "@/features/bundle-categories/hooks/use-bundle-categories";
import {
  useBundleBadges,
  useBundleTags,
} from "@/features/reference-data/hooks/use-reference-data";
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
  const {
    createBundle: createMutation,
    updateBundle: updateMutation,
    updateBundleOwner: updateOwnerMutation,
  } = useBundleMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const isEditMode = typeof bundleId === "number";
  const canCreate = canCreateBundle(permissions);
  const isSuperAdmin = permissions?.is_super_admin ?? false;
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string>
  >({});

  const { data: bundle, isLoading: isLoadingBundle } = useBundle(bundleId ?? 0);
  const { data: adminsData } = useAdminPicker({ per_page: 100 });
  const ownerId = bundle?.created_by ?? null;
  const ownerOptions = useMemo(() => {
    const options = (adminsData?.data ?? []).map((item) => ({
      value: item.id,
      label: item.full_name,
    }));
    if (
      bundle?.creator &&
      !options.some((option) => option.value === bundle.creator!.id)
    ) {
      options.push({
        value: bundle.creator.id,
        label: bundle.creator.full_name,
      });
    }
    return options;
  }, [adminsData, bundle]);
  const { data: productOptionsData, isLoading: isLoadingProductOptions } =
    useBundleProductOptions({ per_page: 1000 });
  const { data: categoriesData } = useBundleCategories({ tree: true });
  // sady: دریافت برچسب‌ها و نشان‌ها با سقف ۱۰۰ به‌جای پیش‌فرض ۱۵تایی صفحه‌بندی
  const { data: tagsData } = useBundleTags({ per_page: 100 });
  // sady: نشان‌های قابل انتخاب برای محصول
  const { data: badgesData } = useBundleBadges({ per_page: 100 });

  const embeddedProducts = useMemo(() => {
    if (!bundle) return [] as BomProduct[];
    const map = new Map<number, BomProduct>();
    const add = (product?: BomProduct | null) => {
      if (product && !map.has(product.id)) map.set(product.id, product);
    };
    const walk = (items: BomItem[]) => {
      items.forEach((item) => {
        add(item.product);
        item.alternatives?.forEach((alt) => add(alt.product));
        if (item.children) walk(item.children);
      });
    };
    if (bundle.bom) walk(bundle.bom);
    bundle.brandings?.forEach((branding) => add(branding.product));
    return Array.from(map.values());
  }, [bundle]);

  const categoryOptions = useMemo(() => {
    const options = treeToOptions(categoriesData?.data ?? []);
    if (
      bundle?.bundle_category &&
      !options.some((option) => option.value === bundle.bundle_category!.id)
    ) {
      options.push({
        value: bundle.bundle_category.id,
        label: bundle.bundle_category.name,
        depth: 0,
      });
    }
    return options;
  }, [categoriesData, bundle]);
  const tagOptions = useMemo(() => {
    const options = (tagsData?.data ?? []).map((t) => ({
      value: t.id,
      label: t.name,
    }));
    const embedded = bundle?.bundle_tags ?? bundle?.tags ?? [];
    embedded.forEach((tag) => {
      if (!options.some((option) => option.value === tag.id)) {
        options.push({ value: tag.id, label: tag.name });
      }
    });
    return options;
  }, [tagsData, bundle]);

  // sady: گزینه‌های نشان‌ها مثل برچسب‌ها (شامل نشان‌های embedded محصول)
  const badgeOptions = useMemo(() => {
    const options = (badgesData?.data ?? []).map((b) => ({
      value: b.id,
      label: b.name,
    }));
    const embedded = bundle?.bundle_badges ?? bundle?.badges ?? [];
    embedded.forEach((badge) => {
      if (!options.some((option) => option.value === badge.id)) {
        options.push({ value: badge.id, label: badge.name });
      }
    });
    return options;
  }, [badgesData, bundle]);

  const productOptions: ProductOption[] = useMemo(() => {
    const options: ProductOption[] = (productOptionsData?.data ?? []).map(
      (p) => ({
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
      })
    );
    embeddedProducts.forEach((p) => {
      if (!options.some((option) => option.value === p.id)) {
        options.push({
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
        });
      }
    });
    return options;
  }, [productOptionsData, embeddedProducts]);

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
      productOptions.map((option) => [option.value, option.label])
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
  }, [bundle, productOptions]);

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
    router.push("/dashboard/bundles");
  };

  const handleSubmit = (values: BundleFormValues) => {
    const onSuccess = () => {
      setServerFieldErrors({});
      toast.success(
        isEditMode
          ? "محصول با موفقیت بروزرسانی شد"
          : "محصول با موفقیت ایجاد شد"
      );
      afterSaved();
    };
    const onError = (error: unknown) => {
      const fieldErrors = getApiFieldErrors(error);
      setServerFieldErrors(fieldErrors);
      toast.error(fieldErrors.bundle_sepidar_code ?? getErrorMessage(error));
    };

    if (isEditMode) {
      updateMutation.mutate(
        { id: bundleId!, payload: values },
        { onSuccess, onError }
      );
    } else {
      createMutation.mutate(values, { onSuccess, onError });
    }
  };

  if (isEditMode && (isLoadingBundle || isLoadingProductOptions)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!isEditMode && !canCreate) {
    return (
      <div className="w-full space-y-6">
        <PageHeader title="افزودن محصول جدید" />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به ایجاد محصول نیستید.
        </p>
      </div>
    );
  }

  const canManage = isEditMode
    ? canManageBundleRecord(permissions, bundle, admin?.id ?? null)
    : canCreate;
  const readOnly = isEditMode && !canManage;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          isEditMode
            ? readOnly
              ? `مشاهده محصول: ${bundle?.name ?? ""}`
              : `مدیریت محصول: ${bundle?.name ?? ""}`
            : "افزودن محصول جدید"
        }
        description={
          isEditMode
            ? readOnly
              ? "مشاهده اطلاعات محصول (فقط خواندنی)"
              : "اطلاعات، ساختار BOM، بریف، برندینگ و اطلاعات تکمیلی محصول"
            : "مراحل را به‌ترتیب طی کنید و در پایان محصول را منتشر کنید"
        }
      >
        {readOnly && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            فقط خواندنی
          </span>
        )}
      </PageHeader>

      {isEditMode && isSuperAdmin && !readOnly && (
        <div className="rounded-xl border border-gray-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">مالک محصول</p>
              <p className="text-xs text-gray-500">
                تغییر مالک محصول (فقط مدیر ارشد)
              </p>
            </div>
            <div className="w-full sm:w-72">
              <Select
                instanceId="bundle-owner-select"
                placeholder="انتخاب مالک..."
                options={ownerOptions}
                value={
                  ownerOptions.find((option) => option.value === ownerId) ?? null
                }
                isDisabled={updateOwnerMutation.isPending}
                onChange={(option) => {
                  const nextOwnerId = option ? Number(option.value) : null;
                  if (
                    nextOwnerId != null &&
                    nextOwnerId !== bundle?.created_by
                  ) {
                    updateOwnerMutation.mutate(
                      { id: bundleId!, created_by: nextOwnerId },
                      {
                        onSuccess: () => toast.success("مالک محصول تغییر کرد"),
                        onError: (error) =>
                          toast.error(getErrorMessage(error)),
                      }
                    );
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      <BundleForm
        initialData={isEditMode ? (enrichedBundle ?? null) : null}
        categories={categoryOptions}
        bundleTags={tagOptions}
        bundleBadges={badgeOptions}
        productOptions={bomProductOptions}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        readOnly={readOnly}
        serverFieldErrors={serverFieldErrors}
      />
    </div>
  );
}