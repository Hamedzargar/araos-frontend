"use client";

// features/pre-invoices/components/cart-page.tsx
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Image as ImageIcon, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import {
  canManageShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatPrice } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCartPreview } from "../hooks/use-pre-invoices";
import { isPreviewBlocked, previewBlockMessages } from "../lib/preview";
import type { CartItem, PreviewItemInput } from "../types";

const STEPS = [
  "سبد خرید",
  "تعیین زمان و نوع ارسال",
  "اطلاعات مالی",
  "بازبینی سفارش و صدور فاکتور",
];

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

function itemFlags(item: CartItem) {
  const hasAlternatives = item.selections.alternatives.length > 0;
  const hasCustomDesign = item.selections.custom_design.some((s) => s.needed);
  const hasBranding = item.selections.branding.some((s) => s.needed);
  return {
    hasAlternatives,
    hasCustomDesign,
    hasBranding,
    personalized: hasAlternatives || hasCustomDesign,
  };
}

export function CartPage() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageShop(permissions);
  const { items, updateItem, removeItem, itemCount } = useCart();
  const [detailsItem, setDetailsItem] = useState<CartItem | null>(null);

  const previewItems = useMemo<PreviewItemInput[]>(
    () =>
      items.map((item) => ({
        bundle_id: item.bundleId,
        quantity: item.quantity,
        delivery_timing: item.deliveryTiming,
        selections: item.selections,
      })),
    [items]
  );
  const preview = useCartPreview(previewItems);
  const results = preview.data?.items ?? [];
  const totals = preview.data?.totals;

  const interimTotal =
    totals?.items_subtotal != null
      ? totals.items_subtotal + (totals.vip_amount ?? 0)
      : null;

  const hasBlockedLine = items.some((_, index) =>
    isPreviewBlocked(results[index])
  );

  return (
    <div className="space-y-6 pb-4">
      {/* Steps */}
      <div className="flex flex-wrap items-center justify-start gap-2 rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
        {STEPS.map((step, index) => (
          <span key={step} className="flex items-center gap-2">
            <span className={index === 0 ? "font-bold text-gray-900" : ""}>
              {step}
            </span>
            {index < STEPS.length - 1 && (
              <ChevronLeft className="h-4 w-4 text-gray-400" />
            )}
          </span>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-white py-16 text-gray-400">
          <ShoppingCart className="h-10 w-10" />
          <p className="text-sm">سبد خرید خالی است.</p>
          <Link href="/shop">
            <Button variant="default" size="sm">
              مشاهده فروشگاه
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_350px]">
          {/* Cart items (start / wide) */}
          <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <h2 className="text-lg font-bold text-gray-900">سبد خرید</h2>
              <span className="text-sm text-gray-500">{itemCount} محصول</span>
            </div>

            {items.map((item, index) => {
              const result = results[index];
              const flags = itemFlags(item);
              const blockMessages = previewBlockMessages(result);
              const lineTotal = result
                ? result.unit_price * item.quantity
                : null;
              return (
                <div
                  key={item.lineId}
                  className="flex flex-col overflow-hidden rounded-xl border border-gray-200 sm:flex-row"
                >
                  <div className="flex w-full shrink-0 flex-col items-center justify-center gap-2 bg-gray-100 p-4 sm:w-[180px]">
                    {item.bundleImage ? (
                      <div className="relative h-12 w-12 overflow-hidden rounded">
                        <MediaImage
                          src={item.bundleImage}
                          alt={item.bundleName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded bg-gray-300 text-white">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                    <span className="text-xs text-gray-500">تصویر محصول</span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <Link
                          href={`/shop/${item.bundleId}`}
                          className="text-base font-bold text-gray-900 hover:text-main-600"
                        >
                          {item.bundleName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.lineId)}
                          className="text-red-500 hover:text-red-700"
                          aria-label="حذف از سبد"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {item.bundleDescription && (
                        <p className="mb-4 text-xs leading-relaxed text-gray-600">
                          {item.bundleDescription}
                        </p>
                      )}

                      <div className="mb-4 grid grid-cols-1 gap-y-2 text-xs sm:grid-cols-2">
                        <div className="text-gray-500">
                          حداقل سفارش (MOQ):{" "}
                          <span className="font-medium text-gray-900">
                            {result?.required_moq != null
                              ? `${result.required_moq} عدد`
                              : "—"}
                          </span>
                        </div>
                        <div className="text-gray-500">
                          قیمت هر عدد:{" "}
                          <span className="font-medium text-gray-900">
                            {money(result?.unit_price)}
                          </span>
                        </div>
                        <div className="text-gray-500">
                          شخصی‌سازی:{" "}
                          <span className="font-medium text-gray-900">
                            {flags.personalized ? "دارد" : "ندارد"}
                          </span>
                        </div>
                        <div className="text-gray-500">
                          برندینگ:{" "}
                          <span className="font-medium text-gray-900">
                            {flags.hasBranding ? "دارد" : "ندارد"}
                          </span>
                        </div>
                        {item.selectionSummary?.length ? (
                          <button
                            type="button"
                            onClick={() => setDetailsItem(item)}
                            className="col-span-full text-right font-medium text-main-600 hover:underline"
                          >
                            مشاهده جزئیات ‹
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-3">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500">تعداد:</span>
                        <div className="w-24">
                          <Input
                            type="number"
                            dir="ltr"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.lineId, {
                                quantity: Number(e.target.value) || 1,
                              })
                            }
                            className="p-1.5 text-center"
                          />
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className="ml-1 text-gray-500">قیمت مجموع:</span>
                        <span className="font-bold text-gray-900">
                          {money(lineTotal)}
                        </span>
                      </div>
                    </div>

                    {blockMessages.map((message, i) => (
                      <p key={i} className="mt-2 text-xs text-red-600">
                        {message}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment details (end / small) */}
          <div className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 lg:sticky lg:top-5">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-lg font-bold text-gray-900">جزییات پرداخت</h2>
            </div>

            <div className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between text-gray-600">
                <span>مجموع قیمت محصولات ({itemCount} محصول)</span>
                <span className="text-gray-900">
                  {money(totals?.items_subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>هزینه تحویل ویژه</span>
                <span className="text-gray-900">{money(totals?.vip_amount)}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>هزینه خدمات</span>
                <span className="text-gray-900">
                  {money(totals?.sale_method_amount)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-bold text-gray-900">جمع کل:</span>
                <span className="font-bold text-gray-900">
                  {money(interimTotal)}
                </span>
              </div>
            </div>

            <div className="my-1 border-t border-dashed border-gray-300" />

            <div className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between text-gray-600">
                <span>مالیات و عوارض</span>
                <span className="text-gray-900">
                  {totals?.tax_amount != null
                    ? money(totals.tax_amount)
                    : "در تسویه محاسبه می‌شود"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">
                  جمع کل پس از مالیات:
                </span>
                <span className="font-bold text-gray-900">
                  {money(totals?.total)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-gray-100 p-4">
              <span className="font-bold text-gray-800">مجموع سبد خرید:</span>
              <span className="text-lg font-bold text-gray-900">
                {money(totals?.total ?? interimTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>مدل فروش</span>
              <span className="text-gray-900">در تسویه انتخاب می‌شود</span>
            </div>

            {hasBlockedLine && (
              <p className="text-xs text-red-600">
                برای ادامه، خطوط دارای خطا را اصلاح کنید.
              </p>
            )}

            <Button
              variant="default"
              onClick={() => router.push("/shop/checkout/delivery")}
              disabled={hasBlockedLine || preview.isPending || !canManage}
              className="w-full py-3.5"
            >
              ثبت سفارش
            </Button>
          </div>
        </div>
      )}

      {preview.isPending && items.length > 0 && (
        <p className="flex items-center gap-2 text-xs text-gray-400">
          <Loader2 className="h-3 w-3 animate-spin" />
          در حال به‌روزرسانی قیمت‌ها...
        </p>
      )}

      <Modal
        open={!!detailsItem}
        onClose={() => setDetailsItem(null)}
        title="جزئیات شخصی‌سازی"
        description={detailsItem?.bundleName}
        size="lg"
      >
        {detailsItem?.selectionSummary?.length ? (
          <div className="flex flex-wrap gap-2">
            {detailsItem.selectionSummary.map((label, index) => (
              <Badge key={`${detailsItem.lineId}-${index}`} tone="gray">
                {label}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">گزینه‌ای انتخاب نشده است.</p>
        )}
      </Modal>
    </div>
  );
}
