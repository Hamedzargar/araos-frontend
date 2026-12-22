// features/credits/components/finance-due-payment-sidebar.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { InfoTile } from "@/components/ui/info-tile";
import { useFinancePreInvoice } from "@/features/finance/hooks/use-finance-pre-invoices";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import {
  canManageFinancePayments,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { SALE_METHODS } from "@/features/pre-invoices/types";
import { useCredit } from "../hooks/use-credits";
import {
  PAYMENT_SOURCE_LABELS,
  type FinanceDuePayment,
} from "../types";
import { PayPaymentModal } from "./pay-payment-modal";

interface FinanceDuePaymentSidebarProps {
  payment: FinanceDuePayment;
  onClose: () => void;
}

export function FinanceDuePaymentSidebar({
  payment,
  onClose,
}: FinanceDuePaymentSidebarProps) {
  const router = useRouter();
  const [payOpen, setPayOpen] = useState(false);
  const { data: permissions } = usePermissions();
  const canManage = canManageFinancePayments(permissions);
  const invoiceId = payment.invoice?.id ?? 0;
  const { data: invoice, isLoading } = useFinancePreInvoice(invoiceId);
  const { data: credit } = useCredit(payment.credit_id ?? 0);

  const payments = invoice?.payments ?? payment.payments ?? [];
  const orderName =
    invoice?.items
      ?.map((item) => item.bundle?.name)
      .filter(Boolean)
      .join("، ") ??
    payment.invoice?.number ??
    payment.invoice?.pre_invoice_code ??
    "—";

  return (
    <>
      <Drawer
        open
        onClose={onClose}
        title="جزییات بدهی"
        side="start"
        size="lg"
        footer={
          <div className="flex justify-end">
            {canManage && (
              <Button
                variant="default"
                onClick={() => setPayOpen(true)}
                disabled={payment.status === "paid"}
              >
                ثبت پرداخت
              </Button>
            )}
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <InfoTile
              label="نوع بدهی"
              value={PAYMENT_SOURCE_LABELS[payment.source]}
            />
            <InfoTile
              label="مشتری"
              value={payment.customer?.legal_name ?? "—"}
            />
            <InfoTile
              label="مبلغ اعتبار دریافتی"
              value={`${formatPrice(payment.amount)} ریال`}
            />
            <InfoTile
              label="مدل فروش"
              value={
                invoice?.sale_method
                  ? enumLabel(SALE_METHODS, invoice.sale_method)
                  : "—"
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <InfoTile
              label="مجموع پرداخت قبلی"
              value={`${formatPrice(payment.paid_amount ?? 0)} ریال`}
            />
            <InfoTile
              label="مانده بدهی"
              value={`${formatPrice(
                payment.remaining_amount ?? payment.amount
              )} ریال`}
            />
            <InfoTile label="تاریخ سررسید" value={payment.due_date} />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-3">
              <span className="text-xs font-bold text-gray-800">سفارش</span>
              <span className="text-xs font-medium text-gray-700">
                {orderName}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-100 p-3">
              <span className="text-xs font-bold text-gray-800">
                تاریخ تحویل سفارش
              </span>
              <span className="text-xs font-medium text-gray-700">
                {payment.invoice?.delivery_date ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-100 p-3">
              <span className="text-xs font-bold text-gray-800">
                وضعیت اعتبار
              </span>
              <span className="text-xs font-medium text-gray-700">
                {payment.status_label}
              </span>
            </div>
            <div className="flex items-center justify-between p-3">
              <span className="text-xs font-bold text-gray-800">
                تاریخ تخصیص اعتبار
              </span>
              <span className="text-xs font-medium text-gray-700">
                {payment.created_at ?? "—"}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-3">
              <span className="text-xs font-bold text-gray-800">
                تاریخچه پرداخت‌ها
              </span>
              <Badge tone="gray">{payments.length} پرداخت</Badge>
            </div>

            {isLoading ? (
              <div className="flex h-24 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-main-500" />
              </div>
            ) : payments.length === 0 ? (
              <p className="py-6 text-center text-xs text-gray-400">
                پرداختی ثبت نشده است.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-white">
                      <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                        تاریخ
                      </th>
                      <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                        مبلغ
                      </th>
                      <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                        روش پرداخت
                      </th>
                      <th className="whitespace-nowrap p-3 text-center font-bold text-gray-900">
                        مشاهده
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-gray-50 last:border-0"
                      >
                        <td className="p-3 text-center text-gray-600">
                          {row.payment_date ?? "—"}
                        </td>
                        <td className="p-3 text-center font-mono text-gray-800">
                          {formatPrice(row.amount)} ریال
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {row.method_label ?? row.method}
                        </td>
                        <td className="p-3 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            className="px-3 py-1.5 text-[10px] font-bold"
                            disabled={!row.receipt_url}
                            onClick={() =>
                              row.receipt_url &&
                              window.open(
                                resolveMediaUrl(row.receipt_url),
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

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-xs font-bold text-gray-800">
                  فاکتور سفارش
                </span>
                <span
                  className="font-mono text-[10px] text-gray-500"
                  dir="ltr"
                >
                  {payment.invoice?.number ??
                    payment.invoice?.pre_invoice_code ??
                    "—"}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 text-[11px] font-bold"
                onClick={() =>
                  invoiceId &&
                  router.push(`/dashboard/pre-invoices/${invoiceId}/document`)
                }
              >
                مشاهده فاکتور
              </Button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-xs font-bold text-gray-800">
                  فرم تایید مشتری
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 text-[11px] font-bold"
                disabled={!credit?.signed_document_url}
                onClick={() =>
                  credit?.signed_document_url &&
                  window.open(
                    resolveMediaUrl(credit.signed_document_url),
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                مشاهده
              </Button>
            </div>
          </div>
        </div>
      </Drawer>

      <PayPaymentModal
        payment={payOpen ? payment : null}
        onClose={() => setPayOpen(false)}
      />
    </>
  );
}
