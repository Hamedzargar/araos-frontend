"use client";

// features/pre-invoices/components/pre-invoice-payment-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useCreditMutations } from "@/features/credits/hooks/use-credits";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canManageInvoiceRecord,
  canManagePreInvoiceRecord,
  canManageSalesCredits,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useAddInvoicePayment,
  usePreInvoice,
} from "../hooks/use-pre-invoices";
import { addPaymentSchema } from "../schemas/pre-invoice.schema";
import type {
  PaymentMethod,
  PaymentMethodFields as PaymentMethodFieldsValue,
} from "../types";
import { ADDABLE_PAYMENT_METHODS, PAYMENT_METHODS } from "../types";
import { PaymentMethodFields } from "./payments-editor";
import { PreInvoiceConversionProgress } from "./pre-invoice-conversion-progress";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | {
          error?: { message?: string };
          message?: string;
          errors?: { invoice?: string[] };
        }
      | undefined;
    return (
      data?.errors?.invoice?.[0] ??
      data?.error?.message ??
      data?.message ??
      fallback
    );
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

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  paid: "پرداخت شده",
  rejected: "رد شده",
  bounced: "برگشتی",
  overdue: "معوق",
  cancelled: "لغو شده",
};

const PAYMENT_STATUS_TONES: Record<
  string,
  "amber" | "green" | "red" | "gray" | "blue"
> = {
  pending: "amber",
  paid: "green",
  rejected: "red",
  bounced: "red",
  overdue: "red",
  cancelled: "gray",
};

function paymentStatusTone(status?: string | null) {
  return PAYMENT_STATUS_TONES[status ?? ""] ?? "gray";
}

export function PreInvoicePaymentPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: invoice, isLoading } = usePreInvoice(id);
  const addPayment = useAddInvoicePayment(id);
  const { consume } = useCreditMutations();
  const [amount, setAmount] = useState("");
  const [fields, setFields] = useState<PaymentMethodFieldsValue>(emptyFields);
  const [creditCode, setCreditCode] = useState("");

  const back = () => router.push(`/dashboard/pre-invoices/${id}`);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  const canManage = invoice.is_invoice
    ? canManageInvoiceRecord(permissions, invoice.created_by, admin?.id)
    : canManagePreInvoiceRecord(permissions, invoice.created_by, admin?.id);
  const canManageCredits = canManageSalesCredits(permissions) || canManage;

  if (!canManage) {
    return (
      <div className="w-full space-y-6">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما دسترسی مدیریت این سفارش را ندارید.
        </p>
      </div>
    );
  }

  if (invoice.status === "cancelled") {
    return (
      <div className="w-full space-y-6">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          برای سفارش لغو شده امکان ثبت پرداخت وجود ندارد.
        </p>
      </div>
    );
  }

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
  const usedCoupons = invoice.coupons ?? [];

  const payments = invoice.payments ?? [];
  const previousPayments = payments.filter(
    (payment) => payment.method !== "coupon"
  );
  const registeredPayments = payments.filter(
    (payment) => payment.status === "paid" || payment.status === "pending"
  );
  const cashRegisteredAmount = registeredPayments
    .filter(
      (payment) =>
        payment.method !== "credit" && payment.method !== "coupon"
    )
    .reduce((sum, payment) => sum + payment.amount, 0);

  const conversionBaseAmount =
    invoice.tracking?.conversion_base_amount ?? total - couponAmount;
  const conversionPaidAmount =
    invoice.tracking?.conversion_paid_amount ?? paidAmount;
  const remainingAmount = Math.max(
    0,
    conversionBaseAmount - conversionPaidAmount
  );

  const parsedAmount = Number(amount || 0);
  const newConversionPaidAmount = conversionPaidAmount + parsedAmount;
  // Backend converts on the rounded `paid_percent` (2 decimals), so exactly
  // 70.00% converts. Round the preview the same way to avoid false "below".
  const newPaidPercent =
    conversionBaseAmount > 0
      ? Math.round(
          ((newConversionPaidAmount / conversionBaseAmount) * 100 + Number.EPSILON) *
            100
        ) / 100
      : 0;
  const neededPercent = Math.max(0, thresholdPercent - newPaidPercent);
  const neededPercentLabel = Number(neededPercent.toFixed(1));
  const thresholdAmount = (conversionBaseAmount * thresholdPercent) / 100;
  const neededAmount = Math.max(
    0,
    Math.round(thresholdAmount - newConversionPaidAmount)
  );
  const belowThreshold = newPaidPercent < thresholdPercent;

  const handleApplyCredit = () => {
    const code = creditCode.trim();
    if (!code) return;

    const credit = credits.find(
      (item) =>
        item.credit_code?.trim().toLowerCase() === code.toLowerCase()
    );

    if (!credit) {
      toast.error("کد اعتبار معتبر نیست یا مربوط به این سفارش نیست.");
      return;
    }

    if (credit.status === "consumed" || credit.status === "paid") {
      toast.error("این کد اعتبار قبلاً مصرف شده است.");
      return;
    }

    if (credit.status !== "approved") {
      toast.error("این کد اعتبار هنوز توسط واحد مالی تایید نشده است.");
      return;
    }

    consume.mutate(credit.id, {
      onSuccess: () => {
        toast.success("کد اعتبار اعمال شد.");
        setCreditCode("");
      },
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
        <h2 className="text-sm font-bold text-gray-800">ثبت فیش پرداخت</h2>
        <button
          type="button"
          onClick={back}
          aria-label="بازگشت"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6">
        <PreInvoiceConversionProgress
          paidPercent={paidPercent}
          thresholdPercent={thresholdPercent}
        />

        {/* Pre-invoice info */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-right">
              <h3 className="mb-1 text-sm font-bold text-gray-900">
                پیش‌فاکتور سفارش
              </h3>
              <p className="text-[10px] text-gray-500">
                شماره {invoice.pre_invoice_code} صادرشده برای{" "}
                {invoice.customer?.legal_name ?? "—"}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => router.push(`/dashboard/pre-invoices/${id}/document`)}
            >
              مشاهده پیش‌فاکتور
            </Button>
          </div>
          <div className="mt-1 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
              <span className="text-gray-500">کل مبلغ فاکتور</span>
              <span className="font-bold">{formatPrice(total)} ریال</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
              <span className="text-gray-500">مبلغ پرداخت شده</span>
              <span className="font-bold">{formatPrice(paidAmount)} ریال</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
              <span className="text-gray-500">مبلغ کل مانده</span>
              <span className="font-bold">
                {formatPrice(remainingAmount)} ریال
              </span>
            </div>
          </div>
        </div>

        {/* Previous payments */}
        {previousPayments.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-5">
            <h3 className="text-right text-sm font-bold text-gray-900">
              پرداخت‌های قبلی
            </h3>
            <div className="flex flex-col gap-2">
              {previousPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 p-3 text-xs"
                >
                  <div className="flex flex-col gap-1 text-right">
                    <span className="font-bold text-gray-900">
                      {payment.method_label ??
                        enumLabel(PAYMENT_METHODS, payment.method)}
                    </span>
                    {payment.payment_date && (
                      <span className="text-[10px] text-gray-500">
                        {payment.payment_date}
                      </span>
                    )}
                    {payment.rejection_reason_title && (
                      <span className="text-[10px] text-red-600">
                        {payment.rejection_reason_title}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-900">
                      {formatPrice(payment.amount)} ریال
                    </span>
                    <Badge tone={paymentStatusTone(payment.status)}>
                      {payment.status_label ??
                        PAYMENT_STATUS_LABELS[payment.status ?? ""] ??
                        "—"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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

        {/* Coupon codes (read-only) */}
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">
            کد تخفیف
          </h3>

          {usedCoupons.length === 0 ? (
            <p className="text-right text-xs text-gray-500">
              کد تخفیفی برای این سفارش ثبت نشده است.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {usedCoupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center gap-2">
                  <Input
                    dir="ltr"
                    readOnly
                    disabled
                    value={coupon.code}
                    className="flex-1 text-left text-xs"
                  />
                  <span className="shrink-0 text-xs text-gray-500">
                    {formatPrice(coupon.amount)} ریال
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Credit code */}
        {canManageCredits && (
          <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
            <h3 className="text-right text-sm font-bold text-gray-900">
              استفاده از کد اعتبار
            </h3>
            <p className="text-right text-xs text-gray-500">
              کد اعتبار را از صفحه «اعتبارات سفارش مشتریان» کپی و در اینجا وارد
              کنید.
            </p>

            <FormField label="کد اعتبار">
              <div className="flex items-center gap-2">
                <Input
                  dir="ltr"
                  placeholder="CR-1405-00010"
                  value={creditCode}
                  onChange={(event) => setCreditCode(event.target.value)}
                  className="flex-1 text-left text-xs"
                />
                <Button
                  variant="default"
                  size="sm"
                  disabled={!creditCode.trim() || consume.isPending}
                  onClick={handleApplyCredit}
                >
                  {consume.isPending ? "در حال اعمال..." : "اعمال کد"}
                </Button>
              </div>
            </FormField>

            <FormField label="مبلغ پرداخت شده از طریق اعتبار">
              <Input
                readOnly
                value={`${formatPrice(creditAmount)} ریال`}
                className="bg-gray-50 text-center"
              />
            </FormField>
          </div>
        )}

        {/* Payment summary */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-5">
          <h3 className="text-right text-sm font-bold text-gray-900">
            مجموع مبالغ پرداختی
          </h3>

          <div className="flex flex-col overflow-hidden rounded-lg border border-gray-200 text-xs">
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت نقدی</span>
              <span className="font-bold text-gray-900">
                {formatPrice(cashRegisteredAmount)} ریال
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت اعتباری</span>
              <span className="font-bold text-gray-900">
                {formatPrice(creditAmount)} ریال
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-200 bg-white p-3">
              <span className="text-gray-600">پرداخت با کد تخفیف</span>
              <span className="font-bold text-gray-900">
                {formatPrice(couponAmount)} ریال
              </span>
            </div>
            <div className="flex items-center justify-between bg-green-50 p-3">
              <span className="font-bold text-gray-800">مجموع پرداخت‌ها</span>
              <span className="font-bold text-gray-900">
                {formatPrice(
                  cashRegisteredAmount + couponAmount + creditAmount
                )}{" "}
                ریال
              </span>
            </div>
          </div>

          {belowThreshold && (
            <div className="mt-1 rounded-lg border border-red-100 bg-red-50 p-3 text-right text-[11px] leading-relaxed text-red-700">
              مجموع پرداخت‌ها حداقل میزان {Math.round(thresholdPercent)}٪ را
              پوشش نداده است؛ برای تبدیل پیش‌فاکتور به فاکتور،{" "}
              {neededPercentLabel}٪ دیگر معادل{" "}
              {formatPrice(neededAmount)} ریال مورد نیاز است. با ثبت این فیش،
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
