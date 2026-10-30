"use client";

// features/pre-invoices/components/checkout-financial-step.tsx
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { enumLabel } from "@/lib/enums";
import { useCart } from "../hooks/use-cart";
import { useCheckout } from "../hooks/use-checkout";
import { useCartPreview } from "../hooks/use-pre-invoices";
import { isPreviewBlocked } from "../lib/preview";
import type { PaymentMode, PreviewItemInput, SaleMethod } from "../types";
import { PAYMENT_MODES, SALE_METHODS } from "../types";
import { CheckoutSummary } from "./checkout-summary";
import { PaymentEditor } from "./payments-editor";

export function CheckoutFinancialStep() {
  const router = useRouter();
  const { items, updateItem } = useCart();
  const { draft, updateDraft } = useCheckout();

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
  const preview = useCartPreview(previewItems, {
    sale_method: draft.saleMethod,
    payment_mode: draft.paymentMode,
  });
  const results = preview.data?.items ?? [];
  const totals = preview.data?.totals;

  const hasBlockedLine = items.some((_, index) =>
    isPreviewBlocked(results[index])
  );

  const hasReceipt = draft.payment.receipt_media_id != null;

  const handlePaymentModeChange = (mode: PaymentMode) => {
    updateDraft({ paymentMode: mode });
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
          <h2 className="mb-1 text-lg font-bold text-gray-900">اطلاعات مالی</h2>
          <p className="text-xs text-gray-500">
            روش فروش و اطلاعات پرداخت را مشخص کنید.
          </p>
        </div>

        <div className="flex flex-col gap-6 p-6">
          <FormField label="روش فروش">
            <Select
              instanceId="checkout-sale-method"
              options={SALE_METHODS.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              value={{
                value: draft.saleMethod,
                label: enumLabel(SALE_METHODS, draft.saleMethod),
              }}
              onChange={(opt) =>
                updateDraft({
                  saleMethod: (opt?.value as SaleMethod) ?? "online",
                })
              }
            />
          </FormField>

          <FormField label="حالت پرداخت">
            <Select
              instanceId="checkout-payment-mode"
              options={PAYMENT_MODES.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              value={{
                value: draft.paymentMode,
                label: enumLabel(PAYMENT_MODES, draft.paymentMode),
              }}
              onChange={(opt) =>
                handlePaymentModeChange(
                  (opt?.value as PaymentMode) ?? "full"
                )
              }
            />
          </FormField>

          <div>
            <h3 className="mb-3 text-sm font-bold text-gray-900">پرداخت</h3>
            <PaymentEditor
              payment={draft.payment}
              paymentMode={draft.paymentMode}
              total={totals?.total ?? null}
              onChange={(payment) => updateDraft({ payment })}
            />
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
          {!hasReceipt && (
            <p className="mb-2 text-xs text-red-600">
              بارگذاری رسید پرداخت الزامی است.
            </p>
          )}
          <Button
            variant="default"
            onClick={() => router.push("/shop/checkout/review")}
            disabled={hasBlockedLine || !hasReceipt || preview.isPending}
            className="w-full py-3.5"
          >
            ادامه به بازبینی
          </Button>
        </div>
      </div>
    </div>
  );
}
