"use client";

// features/pre-invoices/components/pre-invoice-document.tsx
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { usePreInvoice } from "../hooks/use-pre-invoices";
import type { InvoiceStatus, SelectionType } from "../types";
import {
  DELIVERY_METHODS,
  DELIVERY_MODES,
  DELIVERY_TIMINGS,
  INVOICE_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_MODES,
  SALE_METHODS,
} from "../types";

function statusTone(
  status: InvoiceStatus
): "green" | "amber" | "red" | "gray" | "blue" {
  switch (status) {
    case "completed":
      return "green";
    case "cancelled":
      return "red";
    case "pre_invoice":
      return "amber";
    case "finance_approved":
      return "blue";
    default:
      return "gray";
  }
}

const SELECTION_LABELS: Record<SelectionType, string> = {
  alternative: "جایگزین",
  custom_design: "طراحی اختصاصی",
  branding: "برندینگ",
};

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} تومان` : "—";
}

export function PreInvoiceDocument({ id }: { id: number }) {
  const router = useRouter();
  const { data: invoice, isLoading } = usePreInvoice(id);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!invoice) return null;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={`پیش‌فاکتور ${invoice.pre_invoice_code}`}
        description={invoice.is_invoice ? "فاکتور" : "پیش‌فاکتور"}
      >
        {invoice.customer_approved && <Badge tone="green">تایید مشتری</Badge>}
        <Badge tone={statusTone(invoice.status)}>
          {invoice.status_label ?? enumLabel(INVOICE_STATUSES, invoice.status)}
        </Badge>
        <Button
          variant="primary"
          size="sm"
          onClick={() => router.push(`/dashboard/pre-invoices/${id}/payment`)}
        >
          <Plus className="h-4 w-4" />
          افزودن پرداخت
        </Button>
      </PageHeader>

      <SectionCard title="مشتری">
        <InfoRow label="مشتری" value={invoice.customer?.legal_name} />
        <InfoRow label="شخص" value={invoice.customer_user?.full_name} />
      </SectionCard>

      <SectionCard title="تحویل و فروش">
        <InfoRow
          label="روش تحویل"
          value={enumLabel(DELIVERY_METHODS, invoice.delivery_method)}
        />
        {invoice.delivery_address && (
          <InfoRow
            label="آدرس تحویل"
            value={invoice.delivery_address.address_name}
          />
        )}
        <InfoRow
          label="نوع تحویل"
          value={enumLabel(DELIVERY_MODES, invoice.delivery_mode)}
        />
        <InfoRow
          label="روش فروش"
          value={enumLabel(SALE_METHODS, invoice.sale_method)}
        />
        <InfoRow
          label="حالت پرداخت"
          value={enumLabel(PAYMENT_MODES, invoice.payment_mode)}
        />
        {invoice.issued_at && (
          <InfoRow label="تاریخ صدور" value={invoice.issued_at} />
        )}
      </SectionCard>

      <SectionCard title="اقلام">
        <div className="space-y-4">
          {invoice.items.map((item) => (
            <div
              key={item.id}
              className="space-y-2 rounded-lg border border-gray-100 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {item.bundle?.name ?? `باندل #${item.bundle_id}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    تعداد: {item.quantity} ·{" "}
                    {item.delivery_timing_label ??
                      enumLabel(DELIVERY_TIMINGS, item.delivery_timing)}
                    {item.delivery_date ? ` · تحویل: ${item.delivery_date}` : ""}
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {money(item.line_total)}
                  </p>
                  <p className="text-xs text-gray-500">
                    واحد: {money(item.unit_price)}
                  </p>
                </div>
              </div>

              {item.selections?.length ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {item.selections.map((selection) => (
                    <Badge key={selection.id} tone="gray">
                      {selection.type_label ?? SELECTION_LABELS[selection.type]}
                      {selection.type !== "alternative" &&
                        `: ${selection.needed ? "دارد" : "ندارد"}`}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="پرداخت‌ها">
        <div className="space-y-3">
          {invoice.payments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 p-4 text-sm"
            >
              <div className="space-y-1">
                <p className="font-medium text-gray-900">
                  {payment.role_label ?? payment.role}
                </p>
                <p className="text-xs text-gray-500">
                  {payment.method_label ??
                    enumLabel(PAYMENT_METHODS, payment.method)}
                  {payment.status ? ` · ${payment.status}` : ""}
                </p>
                {payment.check_number && (
                  <p className="text-xs text-gray-500">
                    چک {payment.check_number}
                    {payment.check_due_date
                      ? ` · سررسید ${payment.check_due_date}`
                      : ""}
                  </p>
                )}
                {payment.transfer_reference && (
                  <p className="text-xs text-gray-500">
                    پیگیری {payment.transfer_reference}
                  </p>
                )}
                {payment.receipt_url && (
                  <a
                    href={resolveMediaUrl(payment.receipt_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-medium text-main-600 hover:underline"
                  >
                    مشاهده رسید پرداخت
                  </a>
                )}
              </div>
              <p className="font-medium text-gray-900">{money(payment.amount)}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="جمع کل">
        <InfoRow label="جمع اقلام" value={money(invoice.items_subtotal)} />
        <InfoRow label="هزینه تحویل ویژه" value={money(invoice.vip_amount)} />
        <InfoRow
          label="هزینه روش فروش"
          value={money(invoice.sale_method_amount)}
        />
        <InfoRow label="مالیات" value={money(invoice.tax_amount)} />
        <InfoRow label="مبلغ کل" value={money(invoice.total)} />
        {invoice.payment_mode === "advance" && (
          <>
            <InfoRow label="علی‌الحساب" value={money(invoice.advance_amount)} />
            <InfoRow label="مانده" value={money(invoice.remaining_amount)} />
          </>
        )}
      </SectionCard>

      {invoice.notes && (
        <SectionCard title="توضیحات">
          <p className="text-sm text-gray-700">{invoice.notes}</p>
        </SectionCard>
      )}
    </div>
  );
}
