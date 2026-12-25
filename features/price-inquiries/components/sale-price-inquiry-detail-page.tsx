"use client";

// features/price-inquiries/components/sale-price-inquiry-detail-page.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import {
  canManageSalesPriceInquiries,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  usePriceHistory,
  usePriceInquiryMutations,
  useSalePriceProduct,
} from "../hooks/use-price-inquiries";
import type { SaleProductVariation } from "../types";

function priceLabel(value?: number | null) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

/**
 * Backend-owned request state. `request_label` already accounts for history
 * (even when `display_price` is null and no supplier is primary), so it takes
 * precedence over the display-price state.
 */
function priceStateLabel(variation: SaleProductVariation | null) {
  if (!variation) return "—";
  if (variation.request_label === "request_again") return "نیازمند استعلام مجدد کالا";
  if (variation.request_label === "request") return "نیازمند اولین استعلام کالا";
  if (variation.display_price_expired) return "قیمت منقضی";
  if (variation.display_price != null) return "قیمت معتبر";
  return "بدون قیمت";
}

export function SalePriceInquiryDetailPage({
  productId,
}: {
  productId: number;
}) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageSalesPriceInquiries(permissions);
  const { data: product, isLoading } = useSalePriceProduct(productId);
  const { createRequest } = usePriceInquiryMutations();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");

  const variations = product?.variations ?? [];
  const selected: SaleProductVariation | null =
    variations.find((variation) => variation.id === selectedId) ??
    variations[0] ??
    null;
  const history = usePriceHistory(selected?.id ?? 0);

  const gallery = useMemo(() => {
    if (!product) return [];
    return [
      ...(product.featured_image
        ? [{ id: 0, url: product.featured_image }]
        : []),
      ...(product.gallery ?? []),
    ];
  }, [product]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!product) return null;

  const submitRequest = () => {
    if (!canManage || !selected) return;
    if (Number(quantity) < 1) {
      toast.error("تعداد درخواستی را وارد کنید");
      return;
    }
    createRequest.mutate(
      {
        product_id: selected.id,
        quantity: Number(quantity),
        description: description || null,
      },
      {
        onSuccess: () => {
          toast.success("درخواست استعلام کالا ثبت شد");
          setRequestOpen(false);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت درخواست ناموفق بود")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionCard contentClassName="p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              aria-label="بازگشت"
              onClick={() =>
                router.push("/dashboard/sale-pricing/price-inquiries")
              }
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="text-right">
              <h1 className="text-base font-bold text-gray-900">
                {product.name}
              </h1>
              <p className="text-xs text-gray-500">
                {product.category?.name ?? "—"}
                {product.brand ? ` • ${product.brand.name}` : ""}
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* sady: نسبت تصویر 1:1 (مربع) */}
          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-400">
            {gallery[0] ? (
              <MediaImage
                src={gallery[0].url}
                alt={product.name}
                fill
                sizes="400px"
                className="object-contain"
              />
            ) : (
              "تصویر کالا"
            )}
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {gallery.slice(1, 4).map((image) => (
                <div
                  key={image.id}
                  className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                >
                  <MediaImage
                    src={image.url}
                    alt={product.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <SectionCard contentClassName="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap gap-1.5">
              {product.category && (
                <Badge tone="gray">{product.category.name}</Badge>
              )}
              {product.brand && <Badge tone="gray">{product.brand.name}</Badge>}
            </div>

            <div className="text-right">
              <h2 className="text-lg font-bold text-gray-900">
                {product.name}
              </h2>
              {product.short_description && (
                <p className="mt-1 text-xs text-gray-500">
                  {product.short_description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {variations.map((variation) => (
                <label
                  key={variation.id}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 ${
                    selected?.id === variation.id
                      ? "border-main-400 bg-main-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="variation"
                      checked={selected?.id === variation.id}
                      onChange={() => setSelectedId(variation.id)}
                    />
                    <span className="text-sm font-bold text-gray-800">
                      {variation.name}
                    </span>
                  </div>
                  <span className="text-xs text-gray-600">
                    {variation.color?.name ?? "—"}
                  </span>
                </label>
              ))}
            </div>

            {(product.dimensions || product.specs) && (
              <div className="grid grid-cols-2 gap-3">
                {product.dimensions?.weight != null && (
                  <InfoTile
                    label="وزن"
                    value={`${product.dimensions.weight} گرم`}
                  />
                )}
                {product.dimensions?.length != null && (
                  <InfoTile
                    label="ابعاد"
                    value={
                      <span dir="ltr">
                        {product.dimensions.length}*
                        {product.dimensions.width ?? "—"}*
                        {product.dimensions.height ?? "—"}
                      </span>
                    }
                  />
                )}
                {product.specs?.material && (
                  <InfoTile label="جنس" value={product.specs.material} />
                )}
                {product.specs?.unit_of_measure && (
                  <InfoTile
                    label="واحد"
                    value={
                      product.specs.unit_of_measure.symbol ??
                      product.specs.unit_of_measure.name
                    }
                  />
                )}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <SectionCard contentClassName="flex flex-col gap-4 p-5">
            <h2 className="border-b border-gray-100 pb-3 text-center text-sm font-bold text-gray-900">
              اطلاعات قیمت و تامین
            </h2>

            <div className="text-center">
              <span className="mb-1 block text-[11px] text-gray-500">
                آخرین قیمت ثبت شده
              </span>
              <span className="text-lg font-bold text-gray-900">
                {priceLabel(selected?.display_price)}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-xs font-bold text-gray-800">
                  {priceStateLabel(selected)}
                </span>
                <span className="text-[10px] text-gray-500">
                  {selected?.display_price_ttl
                    ? `این قیمت تا ${selected.display_price_ttl} معتبر است.`
                    : "—"}
                </span>
              </div>
            </div>

            {selected?.stock_quantity != null && (
              <div className="rounded-lg bg-gray-50 p-2 text-[11px] text-gray-600">
                موجود در انبار: {selected.stock_quantity} عدد
              </div>
            )}
            {selected?.minimum_lead_time != null && (
              <div className="rounded-lg bg-gray-50 p-2 text-[11px] text-gray-600">
                حداقل زمان آماده‌سازی: {selected.minimum_lead_time} روز
              </div>
            )}

            {canManage && selected?.can_request_price && (
              <Button
                variant="outline"
                className="mt-2 w-full"
                onClick={() => setRequestOpen(true)}
              >
                {selected.request_label === "request_again"
                  ? "استعلام مجدد کالا"
                  : "اولین استعلام کالا"}
              </Button>
            )}
          </SectionCard>
        </div>
      </div>

      {product.long_description && (
        <SectionCard title="معرفی کالا" headerStyle="bar">
          <p className="text-justify text-sm leading-8 text-gray-800">
            {product.long_description}
          </p>
        </SectionCard>
      )}

      <SectionCard title="نمودار و تاریخچه قیمت" headerStyle="bar">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 lg:col-span-3">
            <h3 className="text-center text-sm font-bold text-gray-900">
              خلاصه قیمت
            </h3>
            <div className="flex flex-col items-center border-b border-gray-100 pb-3">
              <span className="mb-1 text-[11px] text-gray-500">
                آخرین قیمت
              </span>
              <span className="text-lg font-bold text-gray-900">
                {priceLabel(selected?.price_summary?.last_price)}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="mb-1 text-[11px] text-gray-500">
                کمترین قیمت
              </span>
              <span className="text-lg font-bold text-gray-900">
                {priceLabel(selected?.price_summary?.lowest_price)}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 lg:col-span-9">
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-right text-xs font-bold text-gray-800">
              روند تغییرات قیمت
            </div>
            {history.isLoading ? (
              <p className="py-6 text-center text-xs text-gray-400">
                در حال دریافت...
              </p>
            ) : (history.data ?? []).length === 0 ? (
              <p className="py-6 text-center text-xs text-gray-400">
                تاریخچه‌ای ثبت نشده است.
              </p>
            ) : (
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-white">
                    <th className="p-3 text-center font-bold text-gray-900">
                      تاریخ
                    </th>
                    <th className="p-3 text-center font-bold text-gray-900">
                      قیمت
                    </th>
                    <th className="p-3 text-center font-bold text-gray-900">
                      منبع
                    </th>
                    <th className="p-3 text-center font-bold text-gray-900">
                      تامین‌کننده
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(history.data ?? []).map((entry, index) => (
                    <tr
                      key={`${entry.recorded_at}-${index}`}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="p-3 text-center text-gray-600">
                        {entry.recorded_at}
                      </td>
                      <td className="p-3 text-center font-mono text-gray-800">
                        {priceLabel(entry.price)}
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        {entry.source === "systematic"
                          ? "قیمت‌گذاری خرید سیستمی"
                          : "استعلام کالای دستی"}
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        {entry.supplier?.name ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </SectionCard>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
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
            <Button variant="outline" onClick={() => setRequestOpen(false)}>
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
