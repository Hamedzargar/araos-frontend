// features/supply-order-finance/components/pay-payment-order-page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { formatPrice, getApiErrorMessage, toEnglishDigits } from "@/lib/utils";
import {
  canManageSupplyPaymentOrders,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  usePaySupplyPaymentOrder,
  useSupplyPaymentOrder,
} from "../hooks/use-supply-order-finance";
import {
  SUPPLY_PAYMENT_METHOD_LABELS,
  SUPPLY_PAYMENT_ORDER_STATUS_LABELS,
  type SupplyPaymentMethod,
} from "../types";

export function PayPaymentOrderPage({
  paymentOrderId,
}: {
  paymentOrderId: number;
}) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyPaymentOrder(paymentOrderId);
  const isFrozen =
    order?.supply_order?.invoice_frozen === true ||
    order?.supply_order?.cancellation_pending === true;
  const payPaymentOrder = usePaySupplyPaymentOrder();
  const { data: permissions } = usePermissions();
  const canManageOrders = canManageSupplyPaymentOrders(permissions);
  const [paymentDate, setPaymentDate] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [receipt, setReceipt] = useState<MediaItem | null>(null);
  const today = useMemo(
    () =>
      toEnglishDigits(
        new DateObject({ calendar: persian, locale: persian_fa }).format(
          "YYYY/MM/DD"
        )
      ),
    []
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const isRejected = order.is_rejected === true || order.status === "rejected";

  if (isRejected) {
    return (
      <div className="flex w-full flex-col gap-6">
        <div className="border-b border-gray-200 pb-5">
          <h1 className="text-right text-xl font-bold text-gray-900">
            پرداخت خرید کالا
          </h1>
        </div>

        <Alert tone="danger" title="این دستور پرداخت رد شده است">
          <div className="flex flex-col gap-1">
            {order.rejection_reason_title && (
              <span>دلیل رد: {order.rejection_reason_title}</span>
            )}
            {order.rejection_notes && (
              <span>توضیحات: {order.rejection_notes}</span>
            )}
            {order.rejected_at && (
              <span>تاریخ رد: {order.rejected_at}</span>
            )}
            <span>
              این دستور پرداخت قابل پرداخت یا تایید مجدد نیست. واحد مالی باید
              دستور پرداخت جدید ایجاد کند.
            </span>
          </div>
        </Alert>

        <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
          {canManageOrders && (
            <Button
              variant="default"
              onClick={() =>
                router.push(
                  `/dashboard/finance/supply-order-payment-requests/${order.supply_order_request_id}/payment-orders`
                )
              }
            >
              ایجاد دستور پرداخت جدید
            </Button>
          )}
          <Button
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={() =>
              router.push("/dashboard/finance/supply-order-payment-orders")
            }
          >
            بازگشت
          </Button>
        </div>
      </div>
    );
  }

  if (order.status !== "pending") {
    return (
      <div className="flex w-full flex-col gap-6">
        <div className="border-b border-gray-200 pb-5">
          <h1 className="text-right text-xl font-bold text-gray-900">
            پرداخت خرید کالا
          </h1>
        </div>

        <Alert tone="info" title="این دستور پرداخت قابل پرداخت نیست">
          وضعیت فعلی:{" "}
          {order.status_label ??
            SUPPLY_PAYMENT_ORDER_STATUS_LABELS[order.status] ??
            order.status}
        </Alert>

        <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
          <Button
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={() =>
              router.push("/dashboard/finance/supply-order-payment-orders")
            }
          >
            بازگشت
          </Button>
        </div>
      </div>
    );
  }

  const method = order.method as SupplyPaymentMethod;
  const methodLabel =
    order.method_label ??
    SUPPLY_PAYMENT_METHOD_LABELS[method] ??
    order.method;
  const supplierName =
    order.supply_order?.supplier?.name ?? order.supplier?.name ?? "-";
  // The field is prefilled with the due date; treat that as the submitted value
  // until the user explicitly changes it.
  const effectivePaymentDate = paymentDate || order.due_date || "";

  const handleSubmit = () => {
    if (!effectivePaymentDate) {
      toast.error("تاریخ پرداخت را وارد کنید.");
      return;
    }
    if (!reference.trim()) {
      toast.error("شماره پیگیری / مرجع را وارد کنید.");
      return;
    }
    payPaymentOrder.mutate(
      {
        paymentOrderId,
        payload: {
          method,
          payment_date: effectivePaymentDate,
          reference: reference.trim(),
          receipt_media_id:
            method === "bank_transfer" ? (receipt?.id ?? null) : null,
          cheque_media_id:
            method === "check" ? (receipt?.id ?? null) : null,
        },
      },
      {
        onSuccess: () => {
          toast.success("پرداخت ثبت شد.");
          router.push("/dashboard/finance/supply-order-payment-orders");
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت پرداخت ناموفق بود.")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-right text-xl font-bold text-gray-900">
          پرداخت خرید کالا
        </h1>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          دستور پرداخت مالی
        </h2>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <InfoTile
            label="شماره فاکتور"
            value={
              <span className="font-mono" dir="ltr">
                {order.supply_order?.invoice_number ?? "—"}
              </span>
            }
          />
          <InfoTile
            label="کالا"
            value={order.supply_order?.product?.name ?? "—"}
          />
          <InfoTile
            label="مبلغ قابل پرداخت"
            value={`${formatPrice(order.amount)} ریال`}
          />
          <InfoTile label="روش پرداخت" value={methodLabel} />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <InfoTile label="ذی‌نفع" value={supplierName} />
          <InfoTile
            label="شناسه ملی ذی‌نفع"
            value={
              <span className="font-mono" dir="ltr">
                —
              </span>
            }
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          {method === "check" ? "صدور چک" : "انتقال بانکی"}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InfoTile
            label="مبلغ پرداخت"
            value={`${formatPrice(order.amount)} ریال`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-4 text-right"
          />
          <FormField label="تاریخ پرداخت *">
            <DateField
              value={effectivePaymentDate}
              onChange={setPaymentDate}
              maxDate={today}
            />
          </FormField>
        </div>

        <FormField
          label={
            method === "check"
              ? "شماره / شناسه چک *"
              : "شماره پیگیری *"
          }
        >
          <Input
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder={method === "check" ? "شناسه چک" : "شماره پیگیری"}
          />
        </FormField>

        <FormField
          label={
            method === "check"
              ? "بارگذاری تصویر چک صیادی"
              : "بارگذاری تصویر فیش پرداختی"
          }
        >
          <MediaUploader
            mode="single"
            accept="image/*,application/pdf"
            value={receipt}
            onSuccess={(data) =>
              setReceipt(Array.isArray(data) ? (data[0] ?? null) : data)
            }
            onRemove={() => setReceipt(null)}
            dropzoneTitle="انتخاب فایل"
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-gray-200 p-5">
        <label className="text-right text-xs font-bold text-gray-800">
          شرح پرداخت
        </label>
        <Textarea
          rows={4}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="توضیحات پرداخت"
        />
      </div>

      <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          className="border-gray-800 text-gray-900"
          onClick={() =>
            router.push("/dashboard/finance/supply-order-payment-orders")
          }
          disabled={payPaymentOrder.isPending}
        >
          انصراف
        </Button>
        {order.can_pay && (
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={payPaymentOrder.isPending || isFrozen}
          >
            {payPaymentOrder.isPending ? "در حال ثبت..." : "ثبت پرداخت"}
          </Button>
        )}
      </div>
    </div>
  );
}
