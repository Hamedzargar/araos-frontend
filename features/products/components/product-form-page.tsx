"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import {
  canCreateProduct,
  canManageProductRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { PRODUCT_QUERY_KEYS, useProduct, useProductMutations } from "../hooks/use-products";
import type { ProductFormValues } from "../schemas/product.schema";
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
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const isEditMode = typeof productId === "number";
  const canCreate = canCreateProduct(permissions);

  const [selectedType, setSelectedType] = useState<"general" | "printed" | null>(null);
  const [typeModalOpen, setTypeModalOpen] = useState(!isEditMode);

  const { data: product, isLoading: isLoadingProduct } = useProduct(
    productId ?? 0
  );
  const { data: categoriesData } = useProductCategories({ tree: true });
  const { data: brandsData } = useBrands({ tree: true });
  // sady: سقف ۱۰۰ به‌جای پیش‌فرض ۱۵ برای واحدهای سنجش
  const { data: uomsData } = useUnitOfMeasures({ per_page: 100 });
  const { data: colorsData } = useColors({ is_active: true, per_page: 1000 });

  const toOptions = (rows: Array<{ id: number | string; name: string }>) =>
    rows.map((row) => ({ value: Number(row.id), label: row.name }));

  const categoryOptions = useMemo(() => {
    const options = treeToOptions(categoriesData?.data ?? []);
    if (
      product?.category &&
      !options.some((option) => option.value === product.category!.id)
    ) {
      options.push({
        value: product.category.id,
        label: product.category.name,
        depth: 0,
      });
    }
    return options;
  }, [categoriesData, product]);
  const brandOptions = useMemo(() => {
    const options = treeToOptions(brandsData?.data ?? []);
    if (
      product?.brand &&
      !options.some((option) => option.value === product.brand!.id)
    ) {
      options.push({ value: product.brand.id, label: product.brand.name, depth: 0 });
    }
    return options;
  }, [brandsData, product]);
  const uomOptions = useMemo(() => {
    const options = toOptions(uomsData?.data ?? []);
    if (
      product?.unit_of_measure &&
      !options.some((option) => option.value === product.unit_of_measure!.id)
    ) {
      options.push({
        value: product.unit_of_measure.id,
        label: product.unit_of_measure.name,
      });
    }
    return options;
  }, [uomsData, product]);
  const colorOptions: ColorSelectOption[] = useMemo(() => {
    const options = (colorsData?.data ?? []).map((color) => ({
      value: color.id,
      label: color.name,
      hex: color.hex,
    }));
    const embedded = [
      ...(product?.color ? [product.color] : []),
      ...(product?.variations ?? [])
        .map((variation) => variation.color)
        .filter((color): color is NonNullable<typeof color> => Boolean(color)),
    ];
    embedded.forEach((color) => {
      if (!options.some((option) => option.value === color.id)) {
        options.push({
          value: color.id,
          label: color.name,
          hex: color.hex,
        });
      }
    });
    return options;
  }, [colorsData, product]);

  const afterSaved = () => {
    queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
    router.push("/dashboard/products");
  };

  const handleSubmit = (values: ProductFormValues) => {
    const mainPayload = { ...values, is_active: true };
    if (isEditMode) {
      updateMutation.mutate(
        { id: productId!, payload: mainPayload },
        {
          onSuccess: () => {
            toast.success("کالا با موفقیت بروزرسانی شد");
            afterSaved();
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        }
      );
    } else {
      createMutation.mutate(mainPayload, {
        onSuccess: () => {
          toast.success("کالا با موفقیت ایجاد شد");
          afterSaved();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      });
    }
  };

  if (isEditMode && isLoadingProduct) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!isEditMode && !canCreate) {
    return (
      <div className="w-full space-y-6">
        <PageHeader title="افزودن کالا" />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به ایجاد کالا نیستید.
        </p>
      </div>
    );
  }

  const canManage = isEditMode
    ? canManageProductRecord(permissions, product, admin?.id ?? null)
    : canCreate;
  const readOnly = isEditMode && !canManage;

  const effectiveType =
    initialTypeForCreate(selectedType, isEditMode, product?.product_type) ?? "general";

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          isEditMode
            ? readOnly
              ? `مشاهده کالا: ${product?.name ?? ""}`
              : `ویرایش کالا: ${product?.name ?? ""}`
            : `افزودن کالای ${effectiveType === "printed" ? "چاپی" : "غیر چاپی"}`
        }
        description={
          isEditMode
            ? readOnly
              ? "مشاهده اطلاعات کالا (فقط خواندنی)"
              : "فرایند افزودن همانند ایجاد است — مراحل را طی کنید"
            : "مراحل را به‌ترتیب طی کنید و در پایان کالا را منتشر کنید"
        }
      >
        {readOnly && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            فقط خواندنی
          </span>
        )}
      </PageHeader>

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
          categories={categoryOptions}
          brands={brandOptions}
          unitOfMeasures={uomOptions}
          colors={colorOptions}
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending || updateMutation.isPending}
          readOnly={readOnly}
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