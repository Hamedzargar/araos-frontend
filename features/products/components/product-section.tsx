"use client";

import { useMemo, useState } from "react";
import { Plus, Archive, ArchiveRestore } from "lucide-react";
import Link from "next/link";
import { ProductTable } from "./product-table";
import { ProductArchiveModal } from "./product-archive-modal";
import { useProducts, useProductMutations } from "../hooks/use-products";
import {
  useDataTableParams,
  DataTableSearch,
  DataTableViewToggle,
  useDebouncedValue,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useProductCategories } from "@/features/product-categories/hooks/use-product-categories";
import { useBrands } from "@/features/reference-data/hooks/use-reference-data";
import {
  canCreateProduct,
  canManageProductRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { treeOptionLabel, treeToOptions } from "@/lib/tree-options";
import { toEnglishDigits } from "@/lib/utils";
import type { Product, ProductQueryParams } from "../types/product.types";
import {
  formatApiError,
  getApiErrorBundles,
  getApiErrorCode,
} from "@/lib/api-error";
import { toast } from "react-toastify";

const PRODUCT_TYPE_OPTIONS = [
  { value: "general", label: "کالای عمومی" },
  { value: "printed", label: "چاپی" },
];

const HAS_SALE_PRICE_OPTIONS = [
  { value: "yes", label: "دارای قیمت فروش" },
  { value: "no", label: "بدون قیمت فروش" },
];

function toNumber(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function ProductSection() {
  const {
    deleteProduct: deleteMutation,
    archiveProduct: archiveMutation,
    unarchiveProduct: unarchiveMutation,
  } = useProductMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canCreate = canCreateProduct(permissions);
  const canManageProduct = (product: Product) =>
    canManageProductRecord(permissions, product, admin?.id ?? null);
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null);
  const [idFilter, setIdFilter] = useState("");
  const [sepidarCode, setSepidarCode] = useState("");
  const [productType, setProductType] = useState<
    "general" | "printed" | undefined
  >();
  const [brandId, setBrandId] = useState<number | undefined>();
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [hasSalePrice, setHasSalePrice] = useState<"yes" | "no" | undefined>();
  const [salePriceMin, setSalePriceMin] = useState("");
  const [salePriceMax, setSalePriceMax] = useState("");

  const debouncedId = useDebouncedValue(idFilter, 400);
  const debouncedSepidar = useDebouncedValue(sepidarCode, 400);
  const debouncedSaleMin = useDebouncedValue(salePriceMin, 400);
  const debouncedSaleMax = useDebouncedValue(salePriceMax, 400);

  const { data: brandsData } = useBrands({ tree: true });
  const { data: categoriesData } = useProductCategories({ tree: true });
  const brandOptions = useMemo(
    () => treeToOptions(brandsData?.data ?? []),
    [brandsData]
  );
  const categoryOptions = useMemo(
    () => treeToOptions(categoriesData?.data ?? []),
    [categoriesData]
  );

  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    isTrash,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    toggleTrash,
    resetToFirstPage,
  } = useDataTableParams({ defaultSortBy: "id" });

  // Products use the `archived` filter instead of the soft-delete trash.
  const isArchivedView = isTrash;

  const { data: productData, isLoading } = useProducts({
    page,
    per_page: perPage,
    sort_by: sortBy as ProductQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    id: toNumber(debouncedId),
    product_sepidar_code: debouncedSepidar.trim() || undefined,
    product_type: productType,
    brand_id: brandId,
    category_id: categoryId,
    has_sale_price:
      hasSalePrice === undefined ? undefined : hasSalePrice === "yes",
    sale_price_min: toNumber(debouncedSaleMin),
    sale_price_max: toNumber(debouncedSaleMax),
    ...(isArchivedView ? { archived: true } : {}),
  });

  const productErrorMessage = (e: unknown) => {
    if (getApiErrorCode(e) === "variation_operation_not_allowed") {
      return "عملیات روی مدل کالا مجاز نیست؛ روی کالای اصلی انجام دهید.";
    }
    return formatApiError(e);
  };

  const handleArchive = (product: Product) => {
    setArchiveTarget(product);
  };

  const confirmArchive = () => {
    if (!archiveTarget) return;
    archiveMutation.mutate(archiveTarget.id, {
      onSuccess: () => {
        toast.success("کالا بایگانی شد");
        setArchiveTarget(null);
      },
      onError: (e) => toast.error(productErrorMessage(e)),
    });
  };

  const handleUnarchive = (id: number) => {
    if (confirm("آیا از خروج این کالا از بایگانی اطمینان دارید؟")) {
      unarchiveMutation.mutate(id, {
        onSuccess: () => toast.success("کالا از بایگانی خارج شد"),
        onError: (e) => toast.error(productErrorMessage(e)),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این کالا اطمینان دارید؟")) {
      deleteMutation.mutate(id, {
        onError: (e) => {
          const code = getApiErrorCode(e);
          if (code === "product_in_bundles") {
            const bundles = getApiErrorBundles(e) ?? [];
            toast.error(
              bundles.length
                ? `این کالا در محصولات زیر استفاده شده است و قابل حذف نیست: ${bundles
                    .map((bundle) => bundle.name)
                    .join("، ")}`
                : "این کالا در محصولات استفاده شده است و قابل حذف نیست."
            );
            return;
          }
          if (code === "variation_operation_not_allowed") {
            toast.error(productErrorMessage(e));
            return;
          }
          if (code === "product_not_archived") {
            toast.error("ابتدا کالا را بایگانی کنید.");
            return;
          }
          toast.error(formatApiError(e));
        },
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isArchivedView ? "کالاهای بایگانی‌شده" : "مدیریت کالاها"}
        description="مشاهده، ویرایش و مدیریت کالاها — کالاها فقط داخل محصول فروخته می‌شوند"
      >
        {!isArchivedView && canCreate && (
          <Link
            href="/dashboard/products/create"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Plus className="h-4 w-4" />
            افزودن کالای جدید
          </Link>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <DataTableSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="جست‌وجوی کالاها..."
          />
          <DataTableViewToggle
            isTrash={isTrash}
            onToggle={toggleTrash}
            activeLabel="نمایش کالاهای فعال"
            inactiveLabel="نمایش بایگانی"
            activeIcon={ArchiveRestore}
            inactiveIcon={Archive}
            activeClassName="border-green-300 bg-green-50 text-green-700 hover:bg-green-100"
            inactiveClassName="border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {/* sady: شناسه کالا همه کاراکترها را قبول می‌کند و با ارقام فارسی هم سازگار است */}
          <Input
            type="text"
            dir="ltr"
            placeholder="شناسه کالا"
            value={idFilter}
            onChange={(event) => {
              setIdFilter(toEnglishDigits(event.target.value));
              resetToFirstPage();
            }}
          />
          <Input
            dir="ltr"
            placeholder="کد سپیدار"
            value={sepidarCode}
            onChange={(event) => {
              setSepidarCode(event.target.value);
              resetToFirstPage();
            }}
          />
          <Select
            instanceId="product-type-filter"
            isClearable
            placeholder="نوع کالا"
            options={PRODUCT_TYPE_OPTIONS}
            value={
              PRODUCT_TYPE_OPTIONS.find(
                (option) => option.value === productType
              ) ?? null
            }
            onChange={(option) => {
              setProductType(
                option?.value as "general" | "printed" | undefined
              );
              resetToFirstPage();
            }}
          />
          <Select
            instanceId="product-brand-filter"
            isClearable
            placeholder="برند"
            options={brandOptions}
            value={
              brandOptions.find((option) => option.value === brandId) ?? null
            }
            onChange={(option) => {
              setBrandId(option ? Number(option.value) : undefined);
              resetToFirstPage();
            }}
            formatOptionLabel={(option) => treeOptionLabel(option)}
          />
          <Select
            instanceId="product-category-filter"
            isClearable
            placeholder="دسته‌بندی"
            options={categoryOptions}
            value={
              categoryOptions.find((option) => option.value === categoryId) ??
              null
            }
            onChange={(option) => {
              setCategoryId(option ? Number(option.value) : undefined);
              resetToFirstPage();
            }}
            formatOptionLabel={(option) => treeOptionLabel(option)}
          />
          <Select
            instanceId="product-sale-price-filter"
            isClearable
            placeholder="وضعیت قیمت فروش"
            options={HAS_SALE_PRICE_OPTIONS}
            value={
              HAS_SALE_PRICE_OPTIONS.find(
                (option) => option.value === hasSalePrice
              ) ?? null
            }
            onChange={(option) => {
              setHasSalePrice(option?.value as "yes" | "no" | undefined);
              resetToFirstPage();
            }}
          />
          <Input
            type="number"
            dir="ltr"
            placeholder="حداقل قیمت فروش (ریال)"
            value={salePriceMin}
            onChange={(event) => {
              setSalePriceMin(event.target.value);
              resetToFirstPage();
            }}
          />
          <Input
            type="number"
            dir="ltr"
            placeholder="حداکثر قیمت فروش (ریال)"
            value={salePriceMax}
            onChange={(event) => {
              setSalePriceMax(event.target.value);
              resetToFirstPage();
            }}
          />
        </div>
      </div>

      <div>
        <ProductTable
          data={productData?.data || []}
          totalRecords={productData?.meta?.total || 0}
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
          sorting={sorting}
          onSortingChange={handleSortingChange}
          isArchivedView={isArchivedView}
          canManageProduct={canManageProduct}
          isSuperAdmin={permissions?.is_super_admin ?? false}
          onArchive={handleArchive}
          onUnarchive={handleUnarchive}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      </div>

      <ProductArchiveModal
        open={archiveTarget != null}
        onClose={() => setArchiveTarget(null)}
        product={archiveTarget}
        onConfirm={confirmArchive}
        isPending={archiveMutation.isPending}
      />
    </div>
  );
}