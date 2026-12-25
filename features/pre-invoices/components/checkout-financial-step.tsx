"use client";

// features/pre-invoices/components/checkout-financial-step.tsx
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  canManageShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCheckout } from "../hooks/use-checkout";
import { useCartPreview, useSaleMethods } from "../hooks/use-pre-invoices";
import { isPreviewBlocked } from "../lib/preview";
import { resolveSaleMethod, saleMethodLabel } from "../lib/sale-methods";
import type { PreviewItemInput } from "../types";
import { CheckoutSummary } from "./checkout-summary";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

export function CheckoutFinancialStep() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageShop(permissions);
  const { items, updateItem } = useCart();
  const { draft, updateDraft, resolved } = useCheckout();
  const [couponInput, setCouponInput] = useState("");
  const { data: saleMethods = [] } = useSaleMethods();
  const effectiveSaleMethod = resolveSaleMethod(saleMethods, draft.saleMethod);

  useEffect(() => {
    if (effectiveSaleMethod && effectiveSaleMethod !== draft.saleMethod) {
      updateDraft({ saleMethod: effectiveSaleMethod });
    }
  }, [effectiveSaleMethod, draft.saleMethod, updateDraft]);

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

  const walletBalance = resolved?.wallet.balance ?? 0;

  // Base preview (no wallet) gives the totals; the wallet preview then applies
  // the wallet amount after the coupon payments.
  const basePreview = useCartPreview(previewItems, {
    sale_method: effectiveSaleMethod || undefined,
    coupon_codes: draft.couponCodes,
  });
  const payableAfterCoupons =
    basePreview.data?.totals?.remaining_after_coupons ?? null;
  const walletAmount =
    draft.walletMode === "max"
      ? Math.min(walletBalance, payableAfterCoupons ?? 0)
      : Math.max(
          0,
          Math.min(
            draft.walletAmount ?? 0,
            walletBalance,
            payableAfterCoupons ?? 0
          )
        );

  const preview = useCartPreview(previewItems, {
    sale_method: effectiveSaleMethod || undefined,
    coupon_codes: draft.couponCodes,
    wallet_amount: walletAmount,
  });
  const results = preview.data?.items ?? basePreview.data?.items ?? [];
  const totals = preview.data?.totals ?? basePreview.data?.totals;
  const coupons = preview.data?.coupons ?? basePreview.data?.coupons ?? [];

  const hasBlockedLine = items.some((_, index) =>
    isPreviewBlocked(results[index])
  );

  const applyCoupon = () => {
    const code = couponInput.trim();
    if (!code) return;
    if (draft.couponCodes.includes(code)) {
      setCouponInput("");
      return;
    }
    updateDraft({ couponCodes: [...draft.couponCodes, code] });
    setCouponInput("");
  };

  const removeCoupon = (code: string) => {
    updateDraft({ couponCodes: draft.couponCodes.filter((c) => c !== code) });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px]">
      <CheckoutSummary
        items={items}
        results={results}
        totals={totals}
        onQuantityChange={(lineId, quantity) =>
          updateItem(lineId, { quantity })
        }
      />

      <div className="flex flex-col rounded-xl border border-gray-200 bg-white lg:order-1">
        <div className="border-b border-gray-200 p-5 text-right">
          <h2 className="mb-1 text-lg font-bold text-gray-900">
            پرداخت و اعتبار سفارش
          </h2>
          <p className="text-xs text-gray-500">
            روش فروش، کیف پول و کد تخفیف را مشخص کنید.
          </p>
        </div>

        <div className="flex flex-col gap-6 p-6">
          <FormField label="روش فروش">
            <Select
              instanceId="checkout-sale-method"
              options={saleMethods.map((method) => ({
                value: method.key,
                label: method.label,
              }))}
              value={
                effectiveSaleMethod
                  ? {
                      value: effectiveSaleMethod,
                      label: saleMethodLabel(saleMethods, effectiveSaleMethod),
                    }
                  : null
              }
              onChange={(opt) =>
                updateDraft({
                  saleMethod: opt?.value ?? "",
                })
              }
            />
          </FormField>

          {/* Wallet */}
          <div className="rounded-xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h3 className="text-sm font-bold text-gray-900">کیف پول مشتری</h3>
              <span className="text-xs text-gray-600">
                موجودی:{" "}
                <span className="font-bold text-gray-900">
                  {formatPrice(walletBalance)} ریال
                </span>
              </span>
            </div>
            <div className="flex flex-col gap-4 bg-gray-50/50 p-4">
              <div className="rounded-lg bg-gray-100 p-2 text-left text-xs font-medium text-gray-600">
                مصرف این سفارش:{" "}
                <span className="font-bold">{formatPrice(walletAmount)} ریال</span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-start gap-3 rounded-lg border border-gray-200 bg-white p-3">
                  <input
                    type="radio"
                    name="wallet_usage"
                    checked={draft.walletMode === "custom"}
                    onChange={() => updateDraft({ walletMode: "custom" })}
                    className="h-4 w-4 accent-black"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    مبلغ دلخواه
                  </span>
                </label>
                <label
                  className={cn(
                    "flex cursor-pointer items-center justify-start gap-3 rounded-lg bg-white p-3",
                    draft.walletMode === "max"
                      ? "border-2 border-gray-400 shadow-sm"
                      : "border border-gray-200"
                  )}
                >
                  <input
                    type="radio"
                    name="wallet_usage"
                    checked={draft.walletMode === "max"}
                    onChange={() => updateDraft({ walletMode: "max" })}
                    className="h-4 w-4 accent-black"
                  />
                  <span className="text-sm font-bold text-gray-900">
                    استفاده حداکثری
                  </span>
                </label>
              </div>

              {draft.walletMode === "custom" && (
                <FormField label="مبلغ کیف پول">
                  <Input
                    type="number"
                    dir="ltr"
                    min={0}
                    max={Math.min(
                      walletBalance,
                      payableAfterCoupons ?? walletBalance
                    )}
                    value={draft.walletAmount ?? 0}
                    onChange={(e) =>
                      updateDraft({
                        walletAmount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </FormField>
              )}

              <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
                <span className="text-xs text-gray-600">مانده مبلغ سفارش:</span>
                <span className="text-sm font-bold text-gray-900">
                  {formatPrice(totals?.remaining_after_wallet ?? 0)} ریال
                </span>
              </div>
            </div>
          </div>

          {/* Coupons */}
          <div className="rounded-xl border border-gray-200">
            <div className="flex items-center justify-between rounded-t-xl border-b border-gray-200 bg-[#e8f0fe] p-4">
              <h3 className="text-sm font-bold text-gray-900">کد تخفیف</h3>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-col items-end gap-3 md:flex-row">
                <div className="flex w-full flex-1 flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-800">
                    وارد کردن کد تخفیف
                  </label>
                  <Input
                    dir="ltr"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="text-left font-mono"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={applyCoupon}
                  className="w-full shrink-0 md:w-auto"
                >
                  اعمال
                </Button>
              </div>

              {draft.couponCodes.map((code) => {
                const applied = coupons.find((coupon) => coupon.code === code);
                return (
                  <div
                    key={code}
                    className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3"
                  >
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-800">
                        {applied
                          ? `کد ${code} با موفقیت اعمال شد.`
                          : `کد ${code} در حال بررسی است.`}
                      </div>
                      {applied && (
                        <div className="text-xs text-green-700">
                          تخفیف اعمال‌شده: {formatPrice(applied.amount)} ریال
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCoupon(code)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                );
              })}

              {(preview.isError || basePreview.isError) && (
                <p className="text-xs text-red-600">
                  {apiErrorMessage(
                    preview.error ?? basePreview.error,
                    "کد تخفیف معتبر نیست."
                  )}
                </p>
              )}
            </div>
          </div>

          <FormField label="توضیحات">
            <Textarea
              rows={3}
              value={draft.notes}
              onChange={(e) => updateDraft({ notes: e.target.value })}
              placeholder="توضیح اختیاری"
            />
          </FormField>
        </div>

        <div className="border-t border-gray-200 p-6">
          {hasBlockedLine && (
            <p className="mb-2 text-xs text-red-600">
              برای ادامه، خطوط دارای خطا را اصلاح کنید.
            </p>
          )}
          <Button
            variant="default"
            onClick={() => router.push("/shop/checkout/review")}
            disabled={
              !canManage ||
              hasBlockedLine ||
              !totals?.complete ||
              preview.isPending ||
              basePreview.isPending
            }
            className="w-full py-3.5"
          >
            تایید اطلاعات و مرور سفارش
          </Button>
        </div>
      </div>
    </div>
  );
}
