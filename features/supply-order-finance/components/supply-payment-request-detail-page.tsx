// features/supply-order-finance/components/supply-payment-request-detail-page.tsx
"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  canManageSupplyPaymentOrders,
  canManageSupplyPaymentRequests,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useSupplyPaymentRequest,
  useSupplyPaymentRequestMutations,
} from "../hooks/use-supply-order-finance";
import {
  SUPPLY_PAYMENT_ORDER_STATUS_LABELS,
  supplyPaymentOrderStatusTone,
} from "../types";
import { SupplyPaymentRequestStatusBadge } from "./supply-payment-request-status-badge";

export function SupplyPaymentRequestDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: request, isLoading } = useSupplyPaymentRequest(id);
  const isFrozen =
    request?.supply_order?.invoice_frozen === true ||
    request?.supply_order?.cancellation_pending === true;
  const { rejectRequest } = useSupplyPaymentRequestMutations();
  const { data: permissions } = usePermissions();
  const canManageRequest = canManageSupplyPaymentRequests(permissions);
  const canManageOrders = canManageSupplyPaymentOrders(permissions);
  const { data: reasons = [] } = useRejectionReasons("supply_order");
  const [rejectOpen, setRejectOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!request) return null;

  const handleReject = (reasonId: number, notes: string) => {
    rejectRequest.mutate(
      {
        requestId: request.id,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست پرداخت رد شد");
          setRejectOpen(false);
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "رد درخواست پرداخت ناموفق بود")
          ),
      }
    );
  };

  const order = request.supply_order;
  const supplier = request.supplier;
  const orderedQuantity = order?.ordered_quantity ?? order?.net_need;
  const netTotal =
    order?.net_total ??
    (orderedQuantity != null && order?.claimed_price != null
      ? orderedQuantity * order.claimed_price
      : null);
  const systemAmount = request.system_amount ?? 0;
  const documentAmount = request.document_amount ?? systemAmount;
  const paid = request.paid_amount ?? 0;
  const remaining =
    request.remaining_amount ?? Math.max(0, documentAmount - paid);
  const mismatch =
    request.document_amount != null &&
    request.system_amount != null &&
    request.document_amount !== request.system_amount;
  const hasMismatch = request.has_mismatch ?? mismatch;
  const difference = Math.abs(documentAmount - systemAmount);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between border-b border-gray-200 pb-5">
        <div className="flex items-center gap-2">
          <Badge tone="gray" className="border border-gray-300 bg-white px-4 py-1.5 text-[11px]">
            خرید عادی
          </Badge>
          <SupplyPaymentRequestStatusBadge
            status={request.status}
            label={request.status_label}
          />
        </div>
        <h1 className="text-right text-xl font-bold text-gray-900">
          پرداخت خرید کالا
        </h1>
      </div>

      {request.status === "rejected" && (
        <Alert tone="danger" title="درخواست پرداخت رد شده است">
          <div className="flex flex-col gap-1">
            {request.rejection_reason_title && (
              <span>دلیل رد: {request.rejection_reason_title}</span>
            )}
            {request.rejection_notes && (
              <span>توضیحات: {request.rejection_notes}</span>
            )}
          </div>
        </Alert>
      )}

      {hasMismatch && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div className="flex flex-col gap-1 text-right text-xs font-medium leading-relaxed text-gray-800">
            <span className="font-bold">هشدار مغایرت مبلغ</span>
            <span>
              درخواست {request.id}: مبلغ ادعایی تامین‌کننده برابر{" "}
              {formatPrice(systemAmount)} ریال است اما فاکتور تامین‌کننده{" "}
              {formatPrice(documentAmount)} ریال ثبت شده است؛ اختلاف{" "}
              {formatPrice(difference)} ریال.
            </span>
            {request.mismatch_type_label && (
              <span>
                نوع مغایرت:{" "}
                <span className="font-bold">{request.mismatch_type_label}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Purchase details */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          جزییات خرید
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="کالا"
            value={
              order?.product
                ? `${order.product.name}${
                    order.product.sku ? ` (${order.product.sku})` : ""
                  }`
                : "—"
            }
          />
          <InfoTile label="نیاز خالص" value={orderedQuantity ?? "—"} />
          <InfoTile
            label="تامین‌کننده"
            value={
              <span className="inline-flex flex-wrap items-center gap-2">
                {supplier?.name ?? "—"}
                {supplier?.is_profile_completed === false && (
                  <Badge tone="amber">اطلاعات ناقص</Badge>
                )}
              </span>
            }
          />
          <InfoTile
            label="قیمت خرید ادعایی"
            value={`${formatPrice(order?.claimed_price ?? 0)} ریال`}
          />
          <InfoTile
            label="زمان آماده‌سازی (Lead time)"
            value={
              order?.lead_time_normal != null
                ? `عادی: ${order.lead_time_normal} روز`
                : "—"
            }
          />
          <InfoTile
            label="موعد تحویل پروژه"
            value={order?.delivery_date ?? "—"}
          />
        </div>
      </div>

      {/* Supplier invoice */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          فاکتور ارسالی تامین
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <InfoTile
            label="شماره فاکتور"
            value={
              <span className="font-mono" dir="ltr">
                {order?.invoice_number ?? "—"}
              </span>
            }
          />
          <InfoTile
            label="نوع فاکتور"
            value={order?.invoice_type_label ?? order?.invoice_type ?? "—"}
          />
          <InfoTile
            label="قیمت خالص کل"
            value={`${formatPrice(netTotal ?? 0)} ریال`}
          />
          <InfoTile
            label="مالیات بر ارزش افزوده (VAT ۱۰٪)"
            value={`${formatPrice(order?.tax_amount ?? 0)} ریال`}
          />
        </div>

        <div className="flex flex-col gap-3 rounded-lg bg-[#f8f9fa] p-4">
          <h3 className="text-right text-xs font-bold text-gray-800">
            مرجع اصلی خرید
          </h3>
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 text-[11px] font-bold"
                disabled={!order?.invoice_media?.url}
                onClick={() =>
                  order?.invoice_media?.url &&
                  window.open(
                    resolveMediaUrl(order.invoice_media.url),
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                مشاهده فاکتور مرجع
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 text-[11px] font-bold"
                disabled={!request.invoice_media?.url}
                onClick={() =>
                  request.invoice_media?.url &&
                  window.open(
                    resolveMediaUrl(request.invoice_media.url),
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                مشاهده فاکتور ارسالی
              </Button>
            </div>
            <span className="text-xs font-bold text-gray-900">
              فاکتور مرجع خرید:{" "}
              <span className="font-mono font-normal" dir="ltr">
                {order?.reference_invoice_number ?? "—"}
              </span>
            </span>
          </div>
          <div className="text-left text-xs font-medium text-gray-600">
            مبلغ نهایی فاکتور (خالص + مالیات):{" "}
            {formatPrice(order?.final_amount ?? documentAmount)} ریال
          </div>
        </div>
      </div>

      {/* Financial summary */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          صورت کامل مالی خرید
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <InfoTile
            label="مبلغ کل خرید ادعایی"
            value={`${formatPrice(systemAmount)} ریال`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
          <InfoTile
            label="مبلغ فاکتور"
            value={`${formatPrice(documentAmount)} ریال`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="پرداخت قبلی"
            value={`${formatPrice(paid)} ریال`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
          <InfoTile
            label="مانده فعلی"
            value={`${formatPrice(remaining)} ریال`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
          <InfoTile
            label="نحوه اجرای تسویه"
            value={order?.payment_execution_label ?? "—"}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200">
          <div className="border-b border-gray-200 bg-[#f8f9fa] p-3 text-right text-xs font-bold text-gray-800">
            پرداخت‌های قبلی
          </div>
          {(request.payments ?? []).length === 0 ? (
            <p className="bg-white py-6 text-center text-xs text-gray-400">
              پرداختی ثبت نشده است.
            </p>
          ) : (
            <div className="overflow-x-auto bg-white">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-white">
                    <th className="p-3 text-center font-bold text-gray-800">
                      تاریخ
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      مبلغ
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      روش پرداخت
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      مرجع
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      مشاهده
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(request.payments ?? []).map((payment) => (
                    <tr key={payment.id}>
                      <td className="p-3 text-center text-gray-600">
                        {payment.paid_at ?? payment.created_at ?? "—"}
                      </td>
                      <td className="p-3 text-center text-gray-800">
                        {formatPrice(payment.amount)} ریال
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        {payment.method_label ?? payment.method}
                      </td>
                      <td
                        className="p-3 text-center font-mono text-gray-600"
                        dir="ltr"
                      >
                        {payment.reference ?? "—"}
                      </td>
                      <td className="p-3 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          className="px-3 py-1.5 text-[10px] font-bold"
                          disabled={!payment.receipt_url}
                          onClick={() =>
                            payment.receipt_url &&
                            window.open(
                              resolveMediaUrl(payment.receipt_url),
                              "_blank",
                              "noopener,noreferrer"
                            )
                          }
                        >
                          مشاهده
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Supplier bank info */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <Badge tone="gray" className="border border-gray-200 bg-white px-3 py-1 text-[10px]">
            خوانده شده از پروفایل تامین‌کننده
          </Badge>
          <h2 className="text-right text-sm font-bold text-gray-900">
            اطلاعات مالی تامین‌کننده
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <InfoTile
            label="نوع پرداخت"
            value={order?.payment_execution_label ?? "—"}
          />
          <InfoTile
            label="نام صاحب حساب تاییدشده"
            value={supplier?.account_holder ?? supplier?.legal_name ?? "—"}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="کد اقتصادی شرکت"
            value={
              <span className="font-mono" dir="ltr">
                {supplier?.economic_code ?? "—"}
              </span>
            }
          />
          <InfoTile
            label="شماره حساب"
            value={
              <span className="font-mono" dir="ltr">
                {supplier?.account_number ?? "—"}
              </span>
            }
          />
          <InfoTile
            label="شماره شبا"
            value={
              <span className="font-mono" dir="ltr">
                {supplier?.sheba_number ?? "—"}
              </span>
            }
          />
        </div>
      </div>

      {(request.payment_orders ?? []).length > 0 && (
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h2 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
            دستورهای پرداخت
          </h2>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-[#f8f9fa]">
                    <th className="p-3 text-center font-bold text-gray-800">
                      وضعیت
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      مبلغ
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      روش
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      سررسید
                    </th>
                    <th className="p-3 text-center font-bold text-gray-800">
                      تایید تامین‌کننده
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(request.payment_orders ?? []).map((paymentOrder) => {
                    const rejected =
                      paymentOrder.is_rejected === true ||
                      paymentOrder.status === "rejected";

                    return (
                      <Fragment key={paymentOrder.id}>
                        <tr className="border-b border-gray-100 last:border-0">
                          <td className="p-3 text-center">
                            <Badge
                              tone={
                                rejected
                                  ? "red"
                                  : supplyPaymentOrderStatusTone(
                                      paymentOrder.status
                                    )
                              }
                            >
                              {paymentOrder.status_label ??
                                SUPPLY_PAYMENT_ORDER_STATUS_LABELS[
                                  paymentOrder.status
                                ] ??
                                paymentOrder.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-center text-gray-800">
                            {formatPrice(paymentOrder.amount)} ریال
                          </td>
                          <td className="p-3 text-center text-gray-600">
                            {paymentOrder.method_label ?? paymentOrder.method}
                          </td>
                          <td className="p-3 text-center text-gray-600">
                            {paymentOrder.due_date}
                          </td>
                          <td className="p-3 text-center text-gray-600">
                            {paymentOrder.supplier_approved_at ?? "—"}
                          </td>
                        </tr>
                        {rejected && (
                          <tr className="border-b border-gray-100 bg-red-50/40">
                            <td colSpan={5} className="p-3">
                              <div className="flex items-start gap-2">
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex flex-wrap items-center justify-between gap-1">
                                    {paymentOrder.rejection_reason_title && (
                                      <h3 className="text-base font-medium tracking-tight text-[#410002] dark:text-[#FFDAD6]">
                                        {paymentOrder.rejection_reason_title}
                                      </h3>
                                    )}
                                  </div>

                                  {paymentOrder.rejection_notes && (
                                    <div className="rounded-2xl text-sm">
                                      <span>{paymentOrder.rejection_notes}</span>
                                    </div>
                                  )}

                                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-medium text-[#690005]/85 dark:text-[#FFB4AB]/90">
                                    {paymentOrder.rejected_by && (
                                      <div className="inline-flex items-center gap-2">
                                        <span className="opacity-75">
                                          رد شده توسط:
                                        </span>
                                        <span className="rounded-full bg-[#BA1A1A]/10 px-2.5 py-0.5 font-mono text-[#410002] dark:bg-black/25 dark:text-[#FFDAD6]">
                                          {typeof paymentOrder.rejected_by ===
                                          "string"
                                            ? paymentOrder.rejected_by
                                            : typeof paymentOrder.rejected_by ===
                                                "object"
                                              ? paymentOrder.rejected_by.name
                                              : paymentOrder.rejected_by}
                                        </span>
                                      </div>
                                    )}
                                    {paymentOrder.rejected_at && (
                                      <div className="inline-flex items-center gap-1.5">
                                        <span>{paymentOrder.rejected_at}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        <div>
          {request.can_reject && canManageRequest && (
            <Button
              variant="danger"
              onClick={() => setRejectOpen(true)}
              disabled={rejectRequest.isPending || isFrozen}
            >
              رد درخواست
            </Button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-gray-800 text-gray-900"
            onClick={() =>
              router.push("/dashboard/finance/supply-order-payment-requests")
            }
          >
            انصراف
          </Button>
          {request.can_create_payment_orders && canManageOrders && (
            <Button
              variant="default"
              disabled={isFrozen}
              onClick={() =>
                router.push(
                  `/dashboard/finance/supply-order-payment-requests/${request.id}/payment-orders`
                )
              }
            >
              دستور پرداخت
            </Button>
          )}
        </div>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        reasons={reasons}
        onSubmit={handleReject}
        isLoading={rejectRequest.isPending}
        title="رد درخواست پرداخت"
      />
    </div>
  );
}
