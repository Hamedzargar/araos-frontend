"use client";

// features/price-inquiries/components/sale-price-inquiries-page.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableSearch } from "@/features/data-table";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProductCategories } from "@/features/product-categories/hooks/use-product-categories";
import {
  canManageSalesPriceInquiries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  usePriceInquiryMutations,
  useSalePriceProducts,
} from "../hooks/use-price-inquiries";
import type {
  PriceSort,
  PriceStatus,
  SaleProductVariation,
} from "../types";

const PRICE_STATUS_OPTIONS = [
  { value: "priced", label: "قیمت فعال" },
  { value: "unpriced", label: "بدون قیمت" },
  { value: "expired", label: "منقضی" },
  { value: "requested", label: "در حال استعلام کالا" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "کمترین قیمت" },
  { value: "price_desc", label: "بیشترین قیمت" },
];

function statusLabel(variation: SaleProductVariation) {
  if (variation.active_price_inquiry) return "در حال استعلام کالا";
  // `request_label` is backend-owned and already accounts for history even when
  // no display price / primary supplier exists — use it as-is.
  if (variation.request_label === "request_again") return "نیازمند استعلام مجدد کالا";
  if (variation.request_label === "request") return "نیازمند اولین استعلام کالا";
  if (variation.display_price_expired) return "منقضی";
  if (variation.display_price != null) return "قیمت معتبر";
  return "بدون قیمت";
}

export function SalePriceInquiriesPage() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageSalesPriceInquiries(permissions);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number>();
  const [priceStatus, setPriceStatus] = useState<PriceStatus>();
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState<PriceSort>("newest");

  const [requestTarget, setRequestTarget] =
    useState<SaleProductVariation | null>(null);
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");

  const { data: categoriesData } = useProductCategories({ per_page: 1000 });
  const { data, isLoading } = useSalePriceProducts({
    search: search || undefined,
    category_id: categoryId,
    price_status: priceStatus,
    price_min: priceMin ? Number(priceMin) : undefined,
    price_max: priceMax ? Number(priceMax) : undefined,
    sort,
    per_page: 100,
  });
  const { createRequest } = usePriceInquiryMutations();

  const categoryOptions = useMemo(
    () =>
      (categoriesData?.data ?? []).map((category) => ({
        value: category.id,
        label: category.name,
      })),
    [categoriesData]
  );

  const variations = data?.data ?? [];

  const openRequest = (variation: SaleProductVariation) => {
    if (!canManage) return;
    setRequestTarget(variation);
    setQuantity("");
    setDescription("");
  };

  const submitRequest = () => {
    if (!canManage || !requestTarget) return;
    if (Number(quantity) < 1) {
      toast.error("تعداد درخواستی را وارد کنید");
      return;
    }
    createRequest.mutate(
      {
        product_id: requestTarget.id,
        quantity: Number(quantity),
        description: description || null,
      },
      {
        onSuccess: () => {
          toast.success("درخواست استعلام کالا ثبت شد");
          setRequestTarget(null);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت درخواست ناموفق بود")),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="استعلام کالا"
        description="درخواست استعلام کالای ۲۴ ساعته برای کالاهای بدون قیمت معتبر"
      />

      <DataTableSearch
        value={search}
        onChange={setSearch}
        placeholder="جست‌وجوی نام، SKU و ..."
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
        <Select
          instanceId="price-inquiry-category"
          isClearable
          placeholder="دسته‌بندی"
          options={categoryOptions}
          value={
            categoryOptions.find((option) => option.value === categoryId) ??
            null
          }
          onChange={(option) =>
            setCategoryId(option ? Number(option.value) : undefined)
          }
        />
        <Select
          instanceId="price-inquiry-status"
          isClearable
          placeholder="وضعیت قیمت"
          options={PRICE_STATUS_OPTIONS}
          value={
            PRICE_STATUS_OPTIONS.find(
              (option) => option.value === priceStatus
            ) ?? null
          }
          onChange={(option) =>
            setPriceStatus(option?.value as PriceStatus | undefined)
          }
        />
        <Input
          type="number"
          dir="ltr"
          placeholder="ارزان‌ترین"
          value={priceMin}
          onChange={(event) => setPriceMin(event.target.value)}
        />
        <Input
          type="number"
          dir="ltr"
          placeholder="گران‌ترین"
          value={priceMax}
          onChange={(event) => setPriceMax(event.target.value)}
        />
        <Select
          instanceId="price-inquiry-sort"
          options={SORT_OPTIONS}
          value={
            SORT_OPTIONS.find((option) => option.value === sort) ?? null
          }
          onChange={(option) =>
            setSort((option?.value as PriceSort) ?? "newest")
          }
        />
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : variations.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">
          کالایی یافت نشد.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {variations.map((variation) => (
            <div
              key={variation.id}
              className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4"
            >
              {/* sady: نسبت تصویر 1:1 (مربع) */}
              <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs text-gray-400">
                {variation.featured_image ? (
                  <MediaImage
                    src={variation.featured_image}
                    alt={variation.name}
                    fill
                    sizes="320px"
                    className="object-cover"
                  />
                ) : (
                  "تصویر کالا"
                )}
              </div>

              <div className="text-right">
                <h3 className="mb-1 text-sm font-bold text-gray-900">
                  {variation.name}
                </h3>
                <div
                  className="mb-2 font-mono text-[10px] text-gray-500"
                  dir="ltr"
                >
                  {variation.sku ?? "—"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {variation.category && (
                    <Badge tone="gray">{variation.category.name}</Badge>
                  )}
                  {variation.product_type_label && (
                    <Badge tone="gray">{variation.product_type_label}</Badge>
                  )}
                  {variation.color && (
                    <Badge tone="gray">{variation.color.name}</Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1 rounded-lg bg-gray-50 p-2 text-center">
                <span className="text-[11px] font-bold text-gray-800">
                  قیمت:{" "}
                  {variation.display_price != null
                    ? `${formatPrice(variation.display_price)} ریال`
                    : "ثبت نشده"}
                </span>
                <span className="text-[10px] text-gray-400">
                  {variation.last_inquiry_at
                    ? `آخرین استعلام کالا: ${variation.last_inquiry_at}`
                    : variation.display_price_ttl
                      ? `تاریخ اعتبار: ${variation.display_price_ttl}`
                      : "—"}
                </span>
              </div>

              {variation.stock_quantity != null && (
                <div className="text-[10px] text-gray-500">
                  موجود در انبار: {variation.stock_quantity} عدد
                </div>
              )}
              {variation.minimum_lead_time != null && (
                <div className="text-[10px] text-gray-500">
                  حداقل زمان آماده‌سازی: {variation.minimum_lead_time} روز
                </div>
              )}

              <div className="rounded-lg border border-gray-200 p-2 text-center text-[10px] text-gray-600">
                {statusLabel(variation)}
              </div>

              <div className="mt-auto flex gap-2">
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    router.push(
                      `/dashboard/sale-pricing/price-inquiries/${variation.id}`
                    )
                  }
                >
                  مشاهده
                </Button>
                {canManage && variation.can_request_price && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openRequest(variation)}
                  >
                    {variation.request_label === "request_again"
                      ? "استعلام مجدد کالا"
                      : "اولین استعلام کالا"}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={requestTarget != null}
        onClose={() => setRequestTarget(null)}
        title="ثبت استعلام کالا"
      >
        <div className="flex flex-col gap-4">
          <FormField label="تعداد تقریبی *">
            <Input
              type="number"
              dir="ltr"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="مثلا 100"
            />
          </FormField>
          <FormField label="توضیح">
            <Textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="توضیحات..."
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRequestTarget(null)}>
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={submitRequest}
              disabled={createRequest.isPending}
            >
              {createRequest.isPending ? "در حال ثبت..." : "ثبت درخواست"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
