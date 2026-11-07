// features/supply-order-finance/components/supply-payment-request-detail-page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useSupplyPaymentRequest,
  useSupplyPaymentRequestMutations,
  useSupplyPaymentRequestRejectionReasons,
} from "../hooks/use-supply-order-finance";
import { LateReceiptModal } from "./late-receipt-modal";

export function SupplyPaymentRequestDetailPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: request, isLoading } = useSupplyPaymentRequest(id);
  const { approve, reject } = useSupplyPaymentRequestMutations();
  const { data: reasons = [] } = useSupplyPaymentRequestRejectionReasons();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [lateReceiptOpen, setLateReceiptOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!request) return null;

  const order = request.supply_order;
  const supplier = request.supplier;
  const systemAmount = request.system_amount ?? 0;
  const documentAmount = request.document_amount ?? systemAmount;
  const paid = request.paid_amount ?? 0;
  const remaining =
    request.remaining_amount ?? Math.max(0, documentAmount - paid);
  const mismatch =
    request.document_amount != null &&
    request.system_amount != null &&
    request.document_amount !== request.system_amount;
  const difference = Math.abs(documentAmount - systemAmount);

  const handleApprove = () => {
    approve.mutate(id, {
      onSuccess: () => toast.success("درخواست پرداخت تایید شد."),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "تایید درخواست ناموفق بود.")),
    });
  };

  const handleReject = (reasonId: number, notes: string) => {
    reject.mutate(
      {
        id,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست پرداخت رد شد.");
          setRejectOpen(false);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "رد درخواست ناموفق بود.")),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between border-b border-gray-200 pb-5">
        <Badge tone="gray" className="border border-gray-300 bg-white px-4 py-1.5 text-[11px]">
          خرید عادی
        </Badge>
        <h1 className="text-right text-xl font-bold text-gray-900">
          پرداخت خرید کالا
        </h1>
      </div>

      {mismatch && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <p className="text-right text-xs font-medium leading-relaxed text-gray-800">
            <span className="font-bold">هشدار مغایرت مبلغ</span>
            <br />
            درخواست {request.id}: مبلغ ادعایی تامین‌کننده برابر{" "}
            {formatPrice(systemAmount)} تومان است اما فاکتور تامین‌کننده{" "}
            {formatPrice(documentAmount)} تومان ثبت شده است؛ اختلاف{" "}
            {formatPrice(difference)} تومان.
          </p>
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
          <InfoTile label="نیاز خالص" value={order?.net_need ?? "—"} />
          <InfoTile label="تامین‌کننده" value={supplier?.name ?? "—"} />
          <InfoTile
            label="قیمت خرید ادعایی"
            value={`${formatPrice(order?.claimed_price ?? 0)} تومان`}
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
            value={`${formatPrice(order?.net_total ?? 0)} تومان`}
          />
          <InfoTile
            label="مالیات بر ارزش افزوده (VAT ۱۰٪)"
            value={`${formatPrice(order?.tax_amount ?? 0)} تومان`}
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
            {formatPrice(order?.final_amount ?? documentAmount)} تومان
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
            value={`${formatPrice(systemAmount)} تومان`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
          <InfoTile
            label="مبلغ فاکتور"
            value={`${formatPrice(documentAmount)} تومان`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile
            label="پرداخت قبلی"
            value={`${formatPrice(paid)} تومان`}
            className="flex-row items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-right"
          />
          <InfoTile
            label="مانده فعلی"
            value={`${formatPrice(remaining)} تومان`}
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
                        {formatPrice(payment.amount)} تومان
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

      {/* Footer actions */}
      <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
        {request.status === "pending" && (
          <>
            <Button
              variant="default"
              onClick={handleApprove}
              disabled={approve.isPending}
            >
              {approve.isPending ? "در حال تایید..." : "تایید درخواست"}
            </Button>
            <Button
              variant="outline"
              className="border-gray-800 text-gray-900"
              onClick={() => setRejectOpen(true)}
              disabled={reject.isPending}
            >
              رد درخواست
            </Button>
          </>
        )}

        {(request.status === "approved" ||
          request.status === "not_required") && (
          <Button
            variant="default"
            onClick={() =>
              router.push(
                `/dashboard/finance/supply-order-payment-requests/${request.id}/payment-orders`
              )
            }
          >
            دستور پرداخت
          </Button>
        )}

        {request.status === "not_required" && (
          <Button
            variant="outline"
            onClick={() => setLateReceiptOpen(true)}
          >
            ثبت فاکتور
          </Button>
        )}

        <Button
          variant="outline"
          className="border-gray-800 text-gray-900"
          onClick={() =>
            router.push("/dashboard/finance/supply-order-payment-requests")
          }
        >
          انصراف
        </Button>
      </div>

      <RejectionModal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        reasons={reasons}
        onSubmit={handleReject}
        isLoading={reject.isPending}
        title="رد درخواست پرداخت"
      />

      <LateReceiptModal
        request={lateReceiptOpen ? request : null}
        onClose={() => setLateReceiptOpen(false)}
      />
    </div>
  );
}
