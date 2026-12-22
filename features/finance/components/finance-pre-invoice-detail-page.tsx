"use client";

// features/finance/components/finance-pre-invoice-detail-page.tsx
import { Fragment, useState } from "react";
import { isAxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { DocumentCard } from "@/components/ui/document-card";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { enumLabel } from "@/lib/enums";
import { fileNameFromUrl, formatPrice } from "@/lib/utils";
import {
  canManageFinancePayments,
  canManageFinancePreInvoices,
  canManageInvoices as canManageSalesInvoices,
  canManagePreInvoices as canManageSalesPreInvoices,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import {
  PAYMENT_METHODS,
  PAYMENT_MODES,
  SALE_METHODS,
  type InvoicePayment,
} from "@/features/pre-invoices/types";
import {
  FINANCE_PRE_INVOICE_QUERY_KEYS,
  useFinancePreInvoice,
  useFinancePaymentMutations,
} from "../hooks/use-finance-pre-invoices";
import { useTransitionPreInvoiceStatus } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { FinancePaymentProgress } from "./finance-payment-progress";

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

function paymentTone(status?: string): "green" | "amber" | "red" | "gray" {
  if (status === "paid") return "green";
  if (status === "pending") return "amber";
  if (status === "rejected" || status === "bounced" || status === "overdue")
    return "red";
  return "gray";
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار",
  paid: "پرداخت شده",
  rejected: "رد شده",
  bounced: "برگشتی",
  overdue: "معوق",
  cancelled: "لغو شده",
};

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

export function FinancePreInvoiceDetailPage({ id }: { id: number }) {
  const { data: invoice, isLoading } = useFinancePreInvoice(id);
  const queryClient = useQueryClient();
  const { approve, reject, approveInvoice, rejectInvoice, markPaid, markBounced, markOverdue, extend } =
    useFinancePaymentMutations(id);
  const transition = useTransitionPreInvoiceStatus(id);
  const { data: permissions } = usePermissions();
  const canManagePreInvoices = canManageFinancePreInvoices(permissions);
  const canManagePayments = canManageFinancePayments(permissions);
  const canManageSales =
    canManageSalesPreInvoices(permissions) ||
    canManageSalesInvoices(permissions);
  const { data: paymentReasons } = useRejectionReasons("payment");
  const { data: invoiceReasons } = useRejectionReasons("pre_invoice");
  const [rejectTarget, setRejectTarget] = useState<
    { kind: "payment"; id: number } | { kind: "invoice" } | null
  >(null);
  const [extendTarget, setExtendTarget] = useState<InvoicePayment | null>(null);
  const [extendDate, setExtendDate] = useState("");

  if (isLoading) {
    return <p className="text-sm text-gray-500">در حال دریافت سفارش...</p>;
  }
  if (!invoice) {
    return <p className="text-sm text-gray-500">سفارش یافت نشد.</p>;
  }

  const pendingPayment = invoice.payments.find((p) => p.status === "pending");
  const canDecide = Boolean(pendingPayment);
  const isPreInvoice = invoice.status === "pre_invoice";

  const methodLabels = Array.from(
    new Set(
      invoice.payments.map((p) =>
        p.method_label ?? enumLabel(PAYMENT_METHODS, p.method)
      )
    )
  ).join("، ");

  const deliveryDate = invoice.items[0]?.delivery_date;

  const handleApprove = (paymentId: number) => {
    approve.mutate(paymentId, {
      onSuccess: () => toast.success("پرداخت تایید شد"),
      onError: (error) =>
        toast.error(apiErrorMessage(error, "خطا در تایید پرداخت")),
    });
  };

  const handleReject = (reasonId: number, notes: string) => {
    if (!rejectTarget) return;
    const payload = {
      rejection_reason_id: reasonId,
      rejection_notes: notes || undefined,
    };
    const onSuccess = () => {
      toast.success("رد ثبت شد");
      setRejectTarget(null);
    };
    const onError = (error: unknown) =>
      toast.error(apiErrorMessage(error, "خطا در رد"));

    if (rejectTarget.kind === "payment") {
      reject.mutate(
        { paymentId: rejectTarget.id, payload },
        { onSuccess, onError }
      );
    } else {
      rejectInvoice.mutate(payload, { onSuccess, onError });
    }
  };

  const handleDecision = (action: string, paymentId: number) => {
    const onSuccess = () => toast.success("وضعیت پرداخت به‌روزرسانی شد");
    const onError = (error: unknown) =>
      toast.error(apiErrorMessage(error, "عملیات پرداخت ناموفق بود"));

    if (action === "mark_paid") {
      markPaid.mutate(paymentId, { onSuccess, onError });
    } else if (action === "mark_bounced") {
      markBounced.mutate(paymentId, { onSuccess, onError });
    } else if (action === "mark_overdue") {
      markOverdue.mutate(paymentId, { onSuccess, onError });
    }
  };

  const openExtend = (payment: InvoicePayment) => {
    setExtendTarget(payment);
    setExtendDate(payment.due_date ?? "");
  };

  const handleExtend = () => {
    if (!extendTarget) return;
    if (!extendDate) {
      toast.error("تاریخ سررسید جدید را وارد کنید.");
      return;
    }
    extend.mutate(
      {
        paymentId: extendTarget.id,
        payload: { due_date: extendDate },
      },
      {
        onSuccess: () => {
          toast.success("سررسید پرداخت تمدید شد.");
          setExtendTarget(null);
        },
        onError: (error) =>
          toast.error(apiErrorMessage(error, "تمدید سررسید ناموفق بود")),
      }
    );
  };

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title={`سفارش ${invoice.id} – ${invoice.order_name ?? ""}`}
        description={invoice.customer?.legal_name ?? undefined}
      >
        <Badge tone={isPreInvoice ? "gray" : "blue"}>
          {invoice.status_label ?? (isPreInvoice ? "در انتظار تایید" : "تایید شده")}
        </Badge>
      </PageHeader>

      <SectionCard title="اطلاعات سفارش" headerStyle="bar">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile label="مشتری" value={invoice.customer?.legal_name} />
          <InfoTile label="شماره سفارش" value={invoice.id} />
          <InfoTile label="نام سفارش" value={invoice.order_name} />
          <InfoTile
            label="مدل فروش"
            value={enumLabel(SALE_METHODS, invoice.sale_method)}
          />
          <InfoTile label="شماره پیش‌فاکتور" value={invoice.pre_invoice_code} />
          <InfoTile label="تاریخ ثبت" value={invoice.created_at} />
          <InfoTile label="تاریخ تحویل" value={deliveryDate} />
        </div>
      </SectionCard>

      <SectionCard title="اسناد مرتبط" headerStyle="bar">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <DocumentCard
            title="فاکتور سفارش"
            subtitle={`شماره ${invoice.id} – صادرشده برای ${invoice.customer?.legal_name ?? "—"}`}
            actionLabel="مشاهده سند"
            href={`/dashboard/pre-invoices/${invoice.id}/document`}
          />
          {invoice.sla_url && (
            <DocumentCard
              title="فرم سفارش محصول (SLA سفارش)"
              subtitle={fileNameFromUrl(invoice.sla_url) || "تایید مشتری"}
              actionLabel="مشاهده سند"
              href={resolveMediaUrl(invoice.sla_url)}
            />
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="اقلام سفارش"
        headerStyle="bar"
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                  محصول
                </th>
                <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  تعداد
                </th>
                <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  قیمت واحد
                </th>
                <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  قیمت مجموع
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="p-3 text-gray-800">
                    {item.bundle?.name ?? `باندل #${item.bundle_id}`}
                  </td>
                  <td className="p-3 text-center text-gray-600">
                    {item.quantity}
                  </td>
                  <td className="p-3 text-center text-gray-600">
                    {money(item.unit_price)}
                  </td>
                  <td className="p-3 text-center text-gray-800">
                    {money(item.line_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 bg-[#f8f9fa] p-4 text-sm">
          <div className="flex items-center justify-between text-gray-700">
            <span>جمع اقلام</span>
            <span>{money(invoice.items_subtotal)}</span>
          </div>
          {invoice.vip_amount > 0 && (
            <div className="flex items-center justify-between text-gray-700">
              <span>هزینه تحویل ویژه</span>
              <span>{money(invoice.vip_amount)}</span>
            </div>
          )}
          {invoice.sale_method_amount > 0 && (
            <div className="flex items-center justify-between text-gray-700">
              <span>هزینه روش فروش</span>
              <span>{money(invoice.sale_method_amount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-gray-700">
            <span>مالیات و عوارض</span>
            <span>{money(invoice.tax_amount)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-dashed border-gray-200 pt-2 text-base font-bold">
            <span>جمع کل سفارش</span>
            <span>{money(invoice.total)}</span>
          </div>
          {invoice.coupon_discount_amount > 0 && (
            <div className="flex items-center justify-between text-gray-700">
              <span>تخفیف کد تخفیف</span>
              <span>-{money(invoice.coupon_discount_amount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-base font-bold text-gray-900">
            <span>مبلغ قابل پرداخت</span>
            <span>{money(invoice.conversion_base_amount)}</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="صورت کامل مالی خرید" headerStyle="bar">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <InfoTile label="کل مبلغ سفارش" value={money(invoice.total)} />
          <InfoTile
            label="تخفیف کد تخفیف"
            value={money(invoice.coupon_discount_amount)}
          />
          <InfoTile
            label="مبلغ پایه تبدیل"
            value={money(invoice.conversion_base_amount)}
          />
          <InfoTile
            label="مجموع پرداخت قبلی"
            value={money(invoice.paid_amount)}
          />
          <InfoTile
            label="پرداخت اعتباری"
            value={money(invoice.credited_amount)}
          />
          <InfoTile
            label="مبلغ موثر برای تبدیل"
            value={money(invoice.conversion_paid_amount)}
          />
          <InfoTile
            label="پرداخت فعلی"
            value={money(invoice.current_payment)}
          />
          <InfoTile
            label="روش پرداخت"
            value={
              [
                enumLabel(PAYMENT_MODES, invoice.payment_mode),
                methodLabels,
              ]
                .filter(Boolean)
                .join(" - ") || "—"
            }
          />
          <InfoTile
            label="مجموع درصد پرداخت"
            value={`${Math.round(invoice.paid_percent)}٪`}
          />
          <InfoTile
            label="مبلغ تسویه باقی‌مانده"
            value={money(invoice.remaining_amount)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="پرداخت‌های قبلی"
        headerStyle="bar"
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="w-20 whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  مشاهده
                </th>
                <th className="w-24 whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  وضعیت
                </th>
                <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                  سند پرداخت
                </th>
                <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                  روش پرداخت
                </th>
                <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                  مبلغ
                </th>
                <th className="whitespace-nowrap p-3 font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.payments.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-6 text-center text-sm text-gray-400"
                  >
                    پرداختی ثبت نشده است.
                  </td>
                </tr>
              )}
              {invoice.payments.map((payment) => (
                <Fragment key={payment.id}>
                  <tr className="border-b border-gray-100">
                    <td className="p-3 text-center">
                      {payment.receipt_url ? (
                        <a
                          href={resolveMediaUrl(payment.receipt_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-gray-300 bg-white px-3 py-1 text-[10px] text-gray-700 transition-colors hover:bg-gray-50"
                        >
                          مشاهده
                        </a>
                      ) : (
                        <span className="text-[10px] text-gray-400">—</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <Badge tone={paymentTone(payment.status)}>
                          {payment.status
                            ? (PAYMENT_STATUS_LABELS[payment.status] ??
                              payment.status)
                            : "—"}
                        </Badge>
                        {payment.decision_required && (
                          <Badge tone="amber" className="text-[9px]">
                            نیاز به تصمیم
                            {payment.decision_type
                              ? ` (${payment.decision_type === "cheque" ? "چک" : payment.decision_type === "credit" ? "اعتبار" : payment.decision_type})`
                              : ""}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-center text-gray-600" dir="ltr">
                      {fileNameFromUrl(payment.receipt_url) || "—"}
                    </td>
                    <td className="p-3 text-center text-gray-600">
                      {payment.method_label ??
                        enumLabel(PAYMENT_METHODS, payment.method)}
                    </td>
                    <td className="p-3 text-center text-gray-800">
                      {money(payment.amount)}
                    </td>
                    <td className="p-3 text-center text-gray-600">
                      {payment.paid_at ?? payment.check_due_date ?? "—"}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {canManagePreInvoices && payment.status === "pending" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={reject.isPending}
                              onClick={() =>
                                setRejectTarget({
                                  kind: "payment",
                                  id: payment.id,
                                })
                              }
                            >
                              رد
                            </Button>
                            <Button
                              variant="default"
                              size="sm"
                              disabled={approve.isPending}
                              onClick={() => handleApprove(payment.id)}
                            >
                              تایید
                            </Button>
                          </>
                        )}
                        {canManagePayments &&
                          payment.allowed_actions?.includes("mark_paid") && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={markPaid.isPending}
                              onClick={() =>
                                handleDecision("mark_paid", payment.id)
                              }
                            >
                              ثبت پرداخت
                            </Button>
                          )}
                        {canManagePayments &&
                          payment.allowed_actions?.includes("mark_bounced") && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={markBounced.isPending}
                              onClick={() =>
                                handleDecision("mark_bounced", payment.id)
                              }
                            >
                              برگشتی
                            </Button>
                          )}
                        {canManagePayments &&
                          payment.allowed_actions?.includes("mark_overdue") && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={markOverdue.isPending}
                              onClick={() =>
                                handleDecision("mark_overdue", payment.id)
                              }
                            >
                              معوق
                            </Button>
                          )}
                        {canManagePayments &&
                          payment.allowed_actions?.includes("extend") && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={extend.isPending}
                              onClick={() => openExtend(payment)}
                            >
                              تمدید
                            </Button>
                          )}
                        {payment.status !== "pending" &&
                          !payment.allowed_actions?.length && (
                            <span className="text-[10px] text-gray-400">
                              —
                            </span>
                          )}
                      </div>
                    </td>
                  </tr>
                  {payment.status === "rejected" && (
                    <tr className="border-b border-gray-100 bg-red-50/40">
                      <td colSpan={7} className="p-3">
                        <div className="flex flex-col gap-1 text-xs text-red-700">
                          {payment.rejection_reason_title && (
                            <span>
                              دلیل رد: {payment.rejection_reason_title}
                            </span>
                          )}
                          {payment.rejection_notes && (
                            <span>توضیحات: {payment.rejection_notes}</span>
                          )}
                          <div className="flex flex-wrap gap-3 text-[11px] text-red-600">
                            {payment.rejected_at && (
                              <span>تاریخ رد: {payment.rejected_at}</span>
                            )}
                            {payment.rejected_by && (
                              <span>
                                رد شده توسط:{" "}
                                {typeof payment.rejected_by === "string"
                                  ? payment.rejected_by
                                  : payment.rejected_by.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="وضعیت پرداخت سفارش" headerStyle="bar">
        <FinancePaymentProgress
          paidPercent={invoice.paid_percent}
          thresholdPercent={invoice.invoice_threshold_percent}
          remainingAmount={invoice.remaining_amount}
          conversionBaseAmount={invoice.conversion_base_amount}
          conversionPaidAmount={invoice.conversion_paid_amount}
          isPreInvoice={isPreInvoice}
        />
      </SectionCard>

      {pendingPayment?.receipt_url && (
        <SectionCard title="اسناد پرداخت" headerStyle="bar">
          <div className="w-full sm:w-1/2">
            <DocumentCard
              title="فیش / رسید پرداخت مشتری"
              subtitle={fileNameFromUrl(pendingPayment.receipt_url)}
              actionLabel="مشاهده فیش"
              href={resolveMediaUrl(pendingPayment.receipt_url)}
            />
          </div>
        </SectionCard>
      )}

      {canDecide && pendingPayment && canManagePreInvoices && (
        <div className="flex justify-end gap-3 pb-4">
          <Button
            variant="outline"
            onClick={() =>
              setRejectTarget({ kind: "payment", id: pendingPayment.id })
            }
            disabled={reject.isPending}
          >
            رد پرداخت
          </Button>
          <Button
            variant="default"
            onClick={() => handleApprove(pendingPayment.id)}
            disabled={approve.isPending}
          >
            {approve.isPending ? "در حال ثبت..." : "تایید پرداخت"}
          </Button>
        </div>
      )}

      {isPreInvoice && !pendingPayment && canManagePreInvoices && (
        <div className="flex justify-end gap-3 pb-4">
          <Button
            variant="outline"
            onClick={() => setRejectTarget({ kind: "invoice" })}
            disabled={rejectInvoice.isPending}
          >
            رد فاکتور
          </Button>
          <Button
            variant="default"
            onClick={() =>
              approveInvoice.mutate(undefined, {
                onSuccess: () => toast.success("فاکتور تایید شد"),
                onError: (error) =>
                  toast.error(apiErrorMessage(error, "خطا در تایید فاکتور")),
              })
            }
            disabled={approveInvoice.isPending}
          >
            {approveInvoice.isPending ? "در حال ثبت..." : "تایید فاکتور"}
          </Button>
        </div>
      )}

      {invoice.status === "finance_approved" && canManagePreInvoices && (
        <div className="flex justify-end gap-3 pb-4">
          <Button
            variant="default"
            onClick={() =>
              transition.mutate(
                { status: "supply" },
                {
                  onSuccess: () => {
                    toast.success("وضعیت سفارش به‌روزرسانی شد");
                    queryClient.invalidateQueries({
                      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.detail(id),
                    });
                    queryClient.invalidateQueries({
                      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.all,
                    });
                  },
                  onError: (error) =>
                    toast.error(apiErrorMessage(error, "خطا در تغییر وضعیت")),
                }
              )
            }
            disabled={transition.isPending}
          >
            {transition.isPending ? "در حال ثبت..." : "شروع تامین"}
          </Button>
        </div>
      )}

      {invoice.status === "ready_for_delivery" && canManageSales && (
        <div className="flex justify-end gap-3 pb-4">
          <Button
            variant="default"
            onClick={() =>
              transition.mutate(
                { status: "completed" },
                {
                  onSuccess: () => {
                    toast.success("وضعیت سفارش به‌روزرسانی شد");
                    queryClient.invalidateQueries({
                      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.detail(id),
                    });
                    queryClient.invalidateQueries({
                      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.all,
                    });
                  },
                  onError: (error) =>
                    toast.error(apiErrorMessage(error, "خطا در تغییر وضعیت")),
                }
              )
            }
            disabled={transition.isPending}
          >
            {transition.isPending ? "در حال ثبت..." : "تکمیل سفارش"}
          </Button>
        </div>
      )}

      <Modal
        open={extendTarget != null}
        onClose={() => setExtendTarget(null)}
        title="تمدید سررسید پرداخت"
      >
        <div className="flex flex-col gap-4">
          <p className="text-right text-xs text-gray-600">
            تاریخ سررسید جدید را برای این پرداخت وارد کنید.
          </p>
          <FormField label="تاریخ سررسید جدید *">
            <DateField value={extendDate} onChange={setExtendDate} />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button
              variant="ghost"
              className="border border-zinc-900 bg-white text-zinc-900"
              onClick={() => setExtendTarget(null)}
            >
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={handleExtend}
              disabled={extend.isPending}
            >
              {extend.isPending ? "در حال ثبت..." : "تمدید سررسید"}
            </Button>
          </div>
        </div>
      </Modal>

      <RejectionModal
        open={rejectTarget != null}
        onClose={() => setRejectTarget(null)}
        reasons={
          (rejectTarget?.kind === "invoice" ? invoiceReasons : paymentReasons) ??
          []
        }
        onSubmit={handleReject}
        isLoading={reject.isPending || rejectInvoice.isPending}
        title={rejectTarget?.kind === "invoice" ? "رد فاکتور" : "رد پرداخت"}
      />
    </div>
  );
}
