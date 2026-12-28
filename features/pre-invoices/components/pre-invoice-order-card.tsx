"use client";

// features/pre-invoices/components/pre-invoice-order-card.tsx
import { Image as ImageIcon } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { formatPrice } from "@/lib/utils";
import { invoiceStageTone, type PreInvoiceCard } from "../types";

interface PreInvoiceOrderCardProps {
  card: PreInvoiceCard;
  onOpen: () => void;
  /** Optional secondary action (e.g. «جزییات پروژه»). */
  onProjectDetails?: () => void;
  /** Show the validity date in the header (control-center only). */
  showValidUntil?: boolean;
  /** Style of the primary «باز کردن سفارش» button. */
  openVariant?: "default" | "outline";
}

/** One order card shared by the control-center and invoices listings. */
export function PreInvoiceOrderCard({
  card,
  onOpen,
  onProjectDetails,
  showValidUntil = false,
  openVariant = "outline",
}: PreInvoiceOrderCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
        <div className="text-right">
          <div className="text-sm font-bold text-gray-900">
            {card.customer?.legal_name ?? "—"}
          </div>
          <div className="text-[11px] text-gray-500">
            کد سفارش: {card.order_number}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={openVariant} size="sm" onClick={onOpen}>
            باز کردن سفارش
          </Button>
          {onProjectDetails && (
            <Button variant="outline" size="sm" onClick={onProjectDetails}>
              جزییات پروژه
            </Button>
          )}
          <Badge tone={invoiceStageTone(card.stage)}>{card.stage_label}</Badge>
          {card.status !== "cancelled" && (
            <Badge tone={card.remaining_amount > 0 ? "amber" : "green"}>
              {card.remaining_amount > 0 ? "در انتظار تسویه" : "تسویه شده"}
            </Badge>
          )}
          {card.cancellation_pending && (
            <Badge tone="amber">در انتظار تایید مالی</Badge>
          )}
          {card.cancellation_status === "rejected" && (
            <Badge tone="red">درخواست لغو رد شد</Badge>
          )}
          {card.is_delayed && (
            <Badge tone="red">
              تاخیر
              {card.delay_cause_label ? ` — ${card.delay_cause_label}` : ""}
              {card.delayed_delivery_date
                ? ` (تحویل ${card.delayed_delivery_date})`
                : ""}
            </Badge>
          )}
          {showValidUntil && (
            <span className="text-[11px] text-gray-500">
              تاریخ اعتبار: {card.valid_until ?? "—"}
            </span>
          )}
          <span className="text-[11px] text-gray-500">
            تاریخ ثبت: {card.issued_at ?? "—"}
          </span>
        </div>
      </div>

      {(card.rejection_reason_title || card.rejection_notes) && (
        <Alert tone="danger" title="دلیل لغو سفارش" className="p-3">
          {card.rejection_reason_title && (
            <div>{card.rejection_reason_title}</div>
          )}
          {card.rejection_notes && (
            <div className="text-xs text-red-700">{card.rejection_notes}</div>
          )}
        </Alert>
      )}

      <div className="flex flex-col">
        {card.items.map((item, index) => (
          <div key={item.id}>
            {index > 0 && (
              <div className="my-1 border-t border-dashed border-gray-200" />
            )}
            <div className="flex flex-col items-center justify-between gap-4 py-2 sm:flex-row">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                {item.bundle?.featured_image ? (
                  <div className="relative h-full w-full">
                    <MediaImage
                      src={item.bundle.featured_image}
                      alt={item.bundle.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <ImageIcon className="h-5 w-5 text-gray-400" />
                )}
              </div>
              <div className="flex w-full flex-1 flex-col justify-between sm:flex-row">
                <div className="flex w-full flex-col gap-1 text-right sm:w-1/2">
                  {index === 0 && (
                    <Badge tone="gray" className="mb-1 w-fit">
                      {item.type === "invoice" ? "فاکتور" : "پیش‌فاکتور"}
                    </Badge>
                  )}
                  <div className="text-sm font-bold text-gray-900">
                    {item.bundle?.name ?? `محصول #${item.bundle_id}`}
                  </div>
                  {item.bundle?.description && (
                    <div className="text-xs text-gray-500">
                      {item.bundle.description}
                    </div>
                  )}
                </div>
                <div className="mt-2 flex w-full justify-between gap-8 text-xs text-gray-600 sm:mt-0 sm:w-auto sm:justify-end">
                  <div>
                    تاریخ تحویل:{" "}
                    <span className="font-medium text-gray-900">
                      {item.delivery_date ?? "—"}
                    </span>
                  </div>
                  <div>
                    تعداد:{" "}
                    <span className="font-medium text-gray-900">
                      {item.quantity} عدد
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
          <span className="text-gray-500">کل مبلغ فاکتور</span>
          <span className="font-bold text-gray-900">
            {formatPrice(card.total)} ریال
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
          <span className="text-gray-500">مبلغ پرداخت شده</span>
          <span className="font-bold text-gray-900">
            {formatPrice(card.paid_amount)} ریال
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs">
          <span className="text-gray-500">مبلغ کل مانده</span>
          <span className="font-bold text-gray-900">
            {formatPrice(card.remaining_amount)} ریال
          </span>
        </div>
      </div>
    </div>
  );
}
