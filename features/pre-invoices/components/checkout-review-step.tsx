"use client";

// features/pre-invoices/components/checkout-review-step.tsx
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  canManageShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCheckout } from "../hooks/use-checkout";
import {
  useCartPreview,
  useCreatePreInvoice,
  useSaleMethods,
} from "../hooks/use-pre-invoices";
import {
  deliveryDateError,
  isPreviewBlocked,
  previewBlockMessages,
} from "../lib/preview";
import { resolveSaleMethod, saleMethodLabel } from "../lib/sale-methods";
import { preInvoiceSchema } from "../schemas/pre-invoice.schema";
import type { PreviewItemInput } from "../types";
import {
  DELIVERY_METHODS,
  DELIVERY_MODES,
  DELIVERY_TIMINGS,
} from "../types";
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

export function CheckoutReviewStep() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageShop(permissions);
  const { items, clear } = useCart();
  const { draft, resolved, reset } = useCheckout();
  const create = useCreatePreInvoice();
  const { data: saleMethods = [] } = useSaleMethods();
  const effectiveSaleMethod = resolveSaleMethod(saleMethods, draft.saleMethod);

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

  const hasInvalidDeliveryDate = items.some((item, index) =>
    Boolean(deliveryDateError(results[index], draft.deliveryDates[item.lineId]))
  );

  const canCreate =
    canManage &&
    !!resolved &&
    !resolved.already_invoiced &&
    !!effectiveSaleMethod &&
    items.length > 0 &&
    !hasBlockedLine &&
    !hasInvalidDeliveryDate &&
    !!totals?.complete &&
    items.every((item) => !!draft.deliveryDates[item.lineId]);

  const handleCreate = () => {
    if (!canManage) {
      toast.error("شما دسترسی ثبت سفارش را ندارید.");
      return;
    }
    if (!resolved) return;

    const payload = {
      pre_invoice_code: resolved.lead.pre_invoice_code,
      delivery_method: draft.deliveryMethod,
      delivery_address_id:
        draft.deliveryMethod === "ship_to_address"
          ? draft.deliveryAddressId
          : null,
      delivery_mode: draft.deliveryMode,
      sale_method: effectiveSaleMethod,
      coupon_codes: draft.couponCodes,
      wallet_amount: walletAmount,
      notes: draft.notes.trim() || null,
      legal_name: draft.legalName || null,
      national_id: draft.nationalId || null,
      economic_code: draft.economicCode || null,
      postal_code: draft.postalCode || null,
      items: items.map((item) => ({
        bundle_id: item.bundleId,
        quantity: item.quantity,
        delivery_timing: item.deliveryTiming,
        delivery_date: draft.deliveryDates[item.lineId] ?? "",
        selections: item.selections,
      })),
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
            value={saleMethodLabel(saleMethods, effectiveSaleMethod)}
          />
        </SectionCard>

        <SectionCard title="اقلام">
          <div className="space-y-3">
            {items.map((item, index) => {
              const result = results[index];
              const blockMessages = previewBlockMessages(result);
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
                    {blockMessages.map((message, i) => (
                      <p key={i} className="mt-1 text-xs text-red-600">
                        {message}
                      </p>
                    ))}
                    {dateError && (
                      <p className="mt-1 text-xs text-red-600">{dateError}</p>
                    )}
                  </div>
                  <p className="font-medium text-gray-900">
                    {result
                      ? `${formatPrice(result.unit_price * item.quantity)} ریال`
                      : "—"}
                  </p>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {coupons.length > 0 && (
          <SectionCard title="کدهای تخفیف">
            {coupons.map((coupon) => (
              <InfoRow
                key={coupon.id}
                label={coupon.code}
                value={`${formatPrice(coupon.amount)} ریال`}
              />
            ))}
            <InfoRow
              label="مجموع تخفیف"
              value={`${formatPrice(totals?.discount_amount ?? 0)} ریال`}
            />
          </SectionCard>
        )}

        <SectionCard title="کیف پول">
          <InfoRow
            label="موجودی کیف پول"
            value={`${formatPrice(walletBalance)} ریال`}
          />
          <InfoRow
            label="پرداخت از کیف پول"
            value={`${formatPrice(walletAmount)} ریال`}
          />
          <InfoRow
            label="مانده قابل پرداخت"
            value={`${formatPrice(totals?.remaining_after_wallet ?? 0)} ریال`}
          />
        </SectionCard>

        {draft.notes && (
          <SectionCard title="توضیحات">
            <p className="text-sm text-gray-700">{draft.notes}</p>
          </SectionCard>
        )}

        <Button
          variant="default"
          onClick={handleCreate}
          disabled={
            !canCreate ||
            create.isPending ||
            preview.isPending ||
            basePreview.isPending
          }
          className="w-full py-3.5"
        >
          ثبت سفارش
        </Button>
      </div>
    </div>
  );
}
