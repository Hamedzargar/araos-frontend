"use client";

// features/pre-invoices/components/checkout-review-step.tsx
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCheckout } from "../hooks/use-checkout";
import { useCartPreview, useCreatePreInvoice } from "../hooks/use-pre-invoices";
import {
  deliveryDateError,
  isPreviewBlocked,
  previewBlockMessage,
} from "../lib/preview";
import { preInvoiceSchema } from "../schemas/pre-invoice.schema";
import type { PreviewItemInput } from "../types";
import {
  DELIVERY_METHODS,
  DELIVERY_MODES,
  DELIVERY_TIMINGS,
  PAYMENT_METHODS,
  PAYMENT_MODES,
  SALE_METHODS,
} from "../types";
import { CheckoutSummary } from "./checkout-summary";
import { toPaymentInput } from "./payments-editor";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

export function CheckoutReviewStep() {
  const router = useRouter();
  const { items, clear } = useCart();
  const { draft, resolved, reset } = useCheckout();
  const create = useCreatePreInvoice();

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

  const paymentInput = toPaymentInput(draft.payment, {
    paymentMode: draft.paymentMode,
    total: totals?.total ?? null,
  });

  const hasBlockedLine = items.some((_, index) =>
    isPreviewBlocked(results[index])
  );

  const hasInvalidDeliveryDate = items.some((item, index) =>
    Boolean(deliveryDateError(results[index], draft.deliveryDates[item.lineId]))
  );

  const advanceValid =
    draft.paymentMode !== "advance" ||
    (paymentInput.amount != null &&
      paymentInput.amount > 0 &&
      totals?.total != null &&
      paymentInput.amount <= totals.total);

  const hasReceipt = paymentInput.receipt_media_id != null;

  const canCreate =
    !!resolved &&
    !resolved.already_invoiced &&
    items.length > 0 &&
    !hasBlockedLine &&
    !hasInvalidDeliveryDate &&
    advanceValid &&
    hasReceipt &&
    items.every((item) => !!draft.deliveryDates[item.lineId]);

  const handleCreate = () => {
    if (!resolved) return;

    const payload = {
      pre_invoice_code: resolved.lead.pre_invoice_code,
      delivery_method: draft.deliveryMethod,
      delivery_address_id:
        draft.deliveryMethod === "ship_to_address"
          ? draft.deliveryAddressId
          : null,
      delivery_mode: draft.deliveryMode,
      sale_method: draft.saleMethod,
      payment_mode: draft.paymentMode,
      notes: draft.notes.trim() || null,
      items: items.map((item) => ({
        bundle_id: item.bundleId,
        quantity: item.quantity,
        delivery_timing: item.deliveryTiming,
        delivery_date: draft.deliveryDates[item.lineId] ?? "",
        selections: item.selections,
      })),
      payments: [paymentInput],
    };

    const parsed = preInvoiceSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "اطلاعات ناقص است");
      return;
    }

    create.mutate(payload, {
      onSuccess: (invoice) => {
        toast.success("پیش‌فاکتور ایجاد شد");
        clear();
        reset();
        router.push(`/dashboard/pre-invoices/${invoice.id}`);
      },
      onError: (error) =>
        toast.error(apiErrorMessage(error, "خطا در ایجاد پیش‌فاکتور")),
    });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px]">
      <CheckoutSummary
        items={items}
        results={results}
        totals={totals}
        onQuantityChange={() => undefined}
      />

      <div className="flex flex-col gap-5 lg:order-1">
        <SectionCard title="بازبینی سفارش">
          <InfoRow label="مشتری" value={resolved?.customer?.legal_name} />
          <InfoRow label="شخص" value={resolved?.customer_user?.full_name} />
          <InfoRow
            label="روش تحویل"
            value={enumLabel(DELIVERY_METHODS, draft.deliveryMethod)}
          />
          <InfoRow
            label="نوع تحویل"
            value={enumLabel(DELIVERY_MODES, draft.deliveryMode)}
          />
          <InfoRow
            label="روش فروش"
            value={enumLabel(SALE_METHODS, draft.saleMethod)}
          />
          <InfoRow
            label="حالت پرداخت"
            value={enumLabel(PAYMENT_MODES, draft.paymentMode)}
          />
        </SectionCard>

        <SectionCard title="اقلام">
          <div className="space-y-3">
            {items.map((item, index) => {
              const result = results[index];
              const blockMessage = previewBlockMessage(result);
              const dateError = deliveryDateError(
                result,
                draft.deliveryDates[item.lineId]
              );
              return (
                <div
                  key={item.lineId}
                  className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 p-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {item.bundleName}
                    </p>
                    <p className="text-xs text-gray-500">
                      تعداد: {item.quantity} ·{" "}
                      {enumLabel(DELIVERY_TIMINGS, item.deliveryTiming)}
                      {draft.deliveryDates[item.lineId]
                        ? ` · تحویل: ${draft.deliveryDates[item.lineId]}`
                        : ""}
                    </p>
                    {blockMessage && (
                      <p className="mt-1 text-xs text-red-600">
                        {blockMessage}
                      </p>
                    )}
                    {dateError && (
                      <p className="mt-1 text-xs text-red-600">{dateError}</p>
                    )}
                  </div>
                  <p className="font-medium text-gray-900">
                    {result
                      ? `${formatPrice(result.unit_price * item.quantity)} تومان`
                      : "—"}
                  </p>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="پرداخت">
          <InfoRow
            label="حالت پرداخت"
            value={enumLabel(PAYMENT_MODES, draft.paymentMode)}
          />
          <InfoRow
            label="روش پرداخت"
            value={enumLabel(PAYMENT_METHODS, draft.payment.method)}
          />
          {draft.paymentMode === "advance" && paymentInput.amount != null && (
            <InfoRow
              label="مبلغ پیش‌پرداخت"
              value={`${formatPrice(paymentInput.amount)} تومان`}
            />
          )}
        </SectionCard>

        {draft.notes && (
          <SectionCard title="توضیحات">
            <p className="text-sm text-gray-700">{draft.notes}</p>
          </SectionCard>
        )}

        <Button
          variant="default"
          onClick={handleCreate}
          disabled={!canCreate || create.isPending}
          className="w-full py-3.5"
        >
          ثبت سفارش
        </Button>
      </div>
    </div>
  );
}
