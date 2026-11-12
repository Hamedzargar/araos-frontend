"use client";

// features/pre-invoices/components/pre-invoice-payment-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useCreditMutations } from "@/features/credits/hooks/use-credits";
import {
  useSalesCoupons,
  useSalesCouponMutations,
} from "@/features/sales-coupons/hooks/use-sales-coupons";
import {
  PRE_INVOICE_QUERY_KEYS,
  useAddInvoicePayment,
  usePreInvoice,
} from "../hooks/use-pre-invoices";
import { addPaymentSchema } from "../schemas/pre-invoice.schema";
import type {
  PaymentMethod,
  PaymentMethodFields as PaymentMethodFieldsValue,
} from "../types";
import { ADDABLE_PAYMENT_METHODS } from "../types";
import { PaymentMethodFields } from "./payments-editor";
import { PreInvoiceConversionProgress } from "./pre-invoice-conversion-progress";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

function emptyFields(): PaymentMethodFieldsValue {
  return {
    method: "bank_transfer",
    bank_account_id: null,
    payment_date: "",
    check_number: "",
    check_due_date: "",
    transfer_reference: "",
    receipt_media_id: null,
    receipt_url: null,
  };
}

export function PreInvoicePaymentPage({ id }: { id: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: invoice, isLoading } = usePreInvoice(id);
  const addPayment = useAddInvoicePayment(id);
  const { consume } = useCreditMutations();
  const { data: unusedCoupons } = useSalesCoupons({
    status: "unused",
    per_page: 100,
  });
  const { useCoupon } = useSalesCouponMutations();
  const [amount, setAmount] = useState("");
  const [fields, setFields] = useState<PaymentMethodFieldsValue>(emptyFields);
  const [couponId, setCouponId] = useState<number | null>(null);

  const back = () => router.push(`/dashboard/pre-invoices/${id}`);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const total = invoice.total;
  const paidAmount = invoice.tracking?.paid_amount ?? 0;
  const paidPercent = invoice.tracking?.paid_percent ?? 0;
  const thresholdPercent = invoice.tracking?.threshold_percent ?? 70;

  const credits = invoice.credits ?? (invoice.credit ? [invoice.credit] : []);
  const creditAmount = credits
    .filter(
      (credit) => credit.status === "consumed" || credit.status === "paid"
    )
    .reduce((sum, credit) => sum + (credit.approved_amount ?? 0), 0);
  const couponAmount = invoice.discount_amount ?? 0;

  const parsedAmount = Number(amount || 0);
  const newPaidPercent =
    total > 0 ? ((paidAmount + parsedAmount) / total) * 100 : 0;
  const neededPercent = Math.max(0, thresholdPercent - newPaidPercent);
  const neededAmount = Math.round((total * neededPercent) / 100);
  const belowThreshold = newPaidPercent < thresholdPercent;

  const handleConsume = (creditId: number) => {
    consume.mutate(creditId, {
      onSuccess: () => toast.success("کد اعتبار اعمال شد."),
      onError: (error) =>
        toast.error(apiErrorMessage(error, "اعمال کد اعتبار ناموفق بود.")),
    });
  };

  const handleSubmit = () => {
    const payload = {
      amount: parsedAmount,
      method: fields.method,
      receipt_media_id:
        fields.method === "wallet" ? null : fields.receipt_media_id,
      payment_date: fields.payment_date || null,
      bank_account_id: fields.method === "cash" ? null : fields.bank_account_id,
      check_number: fields.method === "check" ? fields.check_number || null : null,
      check_due_date:
        fields.method === "check" ? fields.check_due_date || null : null,
      transfer_reference:
        fields.method === "bank_transfer"
          ? fields.transfer_reference || null
          : null,
    };

    const parsed = addPaymentSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "اطلاعات ناقص است");
      return;
    }

    addPayment.mutate(payload, {
      onSuccess: () => {
        toast.success("پرداخت ثبت و به واحد مالی ارسال شد");
        back();
      },
      onError: (error) =>
        toast.error(apiErrorMessage(error, "خطا در ثبت پرداخت")),
    });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5">
        <div className="text-right">
          <h1 className="mb-1 text-base font-bold text-gray-900">
            سفارش {invoice.customer?.legal_name ?? ""}
          </h1>
          <p className="text-xs text-gray-500">شماره سفارش: {invoice.id}</p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
        <button
          type="button"
          onClick={back}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h2 className="text-sm font-bold text-gray-800">ثبت فیش پرداخت</h2>
      </div>

      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6">
        <PreInvoiceConversionProgress
          paidPercent={paidPercent}
          thresholdPercent={thresholdPercent}
        />

        {/* Pre-invoice info */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => router.push(`/dashboard/pre-invoices/${id}/document`)}
            >
              مشاهده پیش‌فاکتور
            </Button>
            <div className="text-right">
              <h3 className="mb-1 text-sm font-bold text-gray-900">
                پیش‌فاکتور سفارش
              </h3>
              <p className="text-[10px] text-gray-500">
                شماره {invoice.pre_invoice_code} صادرشده برای{" "}
                {invoice.customer?.legal_name ?? "—"}
              </p>
            </div>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
              <span className="text-gray-500">کل مبلغ فاکتور</span>
              <span className="font-bold">{formatPrice(total)} ریال</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
              <span className="text-gray-500">مبلغ پیش‌پرداخت</span>
              <span className="font-bold">
                {formatPrice(invoice.advance_amount)} ریال
              </span>
            </div>
          </div>
        </div>

        {/* Payment form */}
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">پرداخت</h3>

          <FormField label="روش پرداخت *">
            <Select
              instanceId="add-payment-method"
              options={ADDABLE_PAYMENT_METHODS.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              value={{
                value: fields.method,
                label: enumLabel(ADDABLE_PAYMENT_METHODS, fields.method),
              }}
              onChange={(opt) =>
                setFields((prev) => ({
                  ...prev,
                  method: (opt?.value as PaymentMethod) ?? "cash",
                }))
              }
            />
          </FormField>

          <FormField label="مبلغ پرداخت *">
            <PriceInput
              dir="ltr"
              placeholder="0"
              value={amount}
              onValueChange={setAmount}
            />
          </FormField>

          <PaymentMethodFields
            value={fields}
            onPatch={(next) => setFields((prev) => ({ ...prev, ...next }))}
          />
        </div>

        {/* Coupon codes */}
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">
            استفاده از کد تخفیف
          </h3>

          {!unusedCoupons?.data?.length ? (
            <p className="text-right text-xs text-gray-500">
              کد تخفیف فعالی موجود نیست.
            </p>
          ) : (
            <>
              <FormField label="کد تخفیف">
                <Select
                  instanceId="use-coupon"
                  placeholder="انتخاب کد تخفیف..."
                  options={(unusedCoupons.data ?? []).map((coupon) => ({
                    value: coupon.id,
                    label: `${coupon.code} — ${formatPrice(coupon.amount)} تومان`,
                  }))}
                  value={
                    (unusedCoupons.data ?? [])
                      .map((coupon) => ({
                        value: coupon.id,
                        label: `${coupon.code} — ${formatPrice(coupon.amount)} تومان`,
                      }))
                      .find((option) => option.value === couponId) ?? null
                  }
                  onChange={(opt) => setCouponId(opt ? Number(opt.value) : null)}
                />
              </FormField>
              <Button
                variant="outline"
                disabled={!couponId || useCoupon.isPending}
                onClick={() => {
                  if (!couponId) return;
                  useCoupon.mutate(
                    {
                      id: couponId,
                      payload: {
                        invoice_id: id,
                        customer_id: invoice.customer?.id,
                      },
                    },
                    {
                      onSuccess: () => {
                        toast.success("کد تخفیف اعمال شد");
                        setCouponId(null);
                        queryClient.invalidateQueries({
                          queryKey: PRE_INVOICE_QUERY_KEYS.detail(id),
                        });
                      },
                      onError: (error) =>
                        toast.error(
                          apiErrorMessage(error, "اعمال کد تخفیف ناموفق بود.")
                        ),
                    }
                  );
                }}
              >
                {useCoupon.isPending ? "در حال اعمال..." : "اعمال کد تخفیف"}
              </Button>
            </>
          )}
        </div>

        {/* Credit codes */}
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">
            استفاده از کد اعتبار
          </h3>

          {credits.length === 0 ? (
            <p className="text-right text-xs text-gray-500">
              کد اعتبار تاییدشده‌ای برای این سفارش وجود ندارد.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {credits.map((credit) => {
                const canConsume = credit.status === "approved";
                const consumed =
                  credit.status === "consumed" || credit.status === "paid";
                return (
                  <div key={credit.id} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        disabled={!canConsume || consume.isPending}
                        onClick={() => handleConsume(credit.id)}
                      >
                        {consumed ? "-" : "+"}
                      </Button>
                      <Input
                        dir="ltr"
                        readOnly
                        value={credit.credit_code ?? "—"}
                        className="flex-1 text-left text-xs"
                      />
                      <Button
                        variant="default"
                        size="sm"
                        disabled={!canConsume || consume.isPending}
                        onClick={() => handleConsume(credit.id)}
                      >
                        {consumed ? "مصرف شده" : "اعمال کد"}
                      </Button>
                    </div>
                    <span className="pr-10 text-right text-[11px] text-gray-500">
                      {credit.status_label} — مبلغ:{" "}
                      {formatPrice(
                        credit.approved_amount ?? credit.requested_amount
                      )}{" "}
                      تومان
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <FormField label="مبلغ پرداخت شده از طریق اعتبار">
            <Input
              readOnly
              value={`${formatPrice(creditAmount)} تومان`}
              className="bg-gray-50 text-center"
            />
          </FormField>
        </div>

        {/* Payment summary */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">
            مجموع مبالغ پرداختی
          </h3>

          <div className="flex flex-col overflow-hidden rounded-lg border border-gray-200 text-xs">
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت نقدی</span>
              <span className="font-bold text-gray-900">
                {formatPrice(parsedAmount)} ریال
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت اعتباری</span>
              <span className="font-bold text-gray-900">
                {formatPrice(creditAmount)} تومان
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت با کد تخفیف</span>
              <span className="font-bold text-gray-900">
                {formatPrice(couponAmount)} تومان
              </span>
            </div>
            <div className="flex items-center justify-between bg-green-50 p-3">
              <span className="font-bold text-gray-800">مجموع پرداخت‌ها</span>
              <span className="font-bold text-gray-900">
                {formatPrice(parsedAmount + couponAmount + creditAmount)} تومان
              </span>
            </div>
          </div>

          {belowThreshold && (
            <div className="mt-1 rounded-lg border border-red-100 bg-red-50 p-3 text-right text-[11px] leading-relaxed text-red-700">
              مجموع پرداخت‌ها حداقل میزان {Math.round(thresholdPercent)}٪ را
              پوشش نداده است؛ برای تبدیل پیش‌فاکتور به فاکتور،{" "}
              {Math.round(neededPercent)}٪ دیگر معادل{" "}
              {formatPrice(neededAmount)} تومان مورد نیاز است. با ثبت این فیش،
              پیش‌فاکتور به فاکتور تبدیل نمی‌شود.
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-2 flex gap-3">
          <Button variant="outline" onClick={back}>
            انصراف
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={addPayment.isPending}
          >
            {addPayment.isPending ? "در حال ثبت..." : "ثبت و ارسال به واحد مالی"}
          </Button>
        </div>
      </div>
    </div>
  );
}
