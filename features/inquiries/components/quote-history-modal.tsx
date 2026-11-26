"use client";

// features/inquiries/components/quote-history-modal.tsx
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatPrice } from "@/lib/utils";
import { useSupplierProductQuoteHistory } from "../hooks/use-inquiries";

interface QuoteHistoryModalProps {
  open: boolean;
  onClose: () => void;
  supplierId: number;
  productId: number;
  supplierName?: string;
  productName?: string;
}

/** Full quote history for one supplier + product, newest first (suppliers flow §7.1). */
export function QuoteHistoryModal({
  open,
  onClose,
  supplierId,
  productId,
  supplierName,
  productName,
}: QuoteHistoryModalProps) {
  const { data, isLoading } = useSupplierProductQuoteHistory(
    supplierId,
    productId,
    { per_page: 30 },
    open
  );
  const rows = data?.data ?? [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تاریخچه قیمت"
      description={[supplierName, productName].filter(Boolean).join(" — ")}
      size="lg"
    >
      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">
          تاریخچه‌ای ثبت نشده است.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-lg border border-gray-200 p-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-gray-500">
                  {row.submitted_at ?? row.created_at ?? "—"}
                </span>
                <Badge tone={row.can_supply ? "green" : "red"}>
                  {row.can_supply ? "امکان تامین" : "عدم امکان تامین"}
                </Badge>
              </div>

              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-gray-900">
                  {row.offered_price != null
                    ? `${formatPrice(row.offered_price)} ریال`
                    : "—"}
                </span>
                {row.inquiry?.request_code && (
                  <span
                    className="font-mono text-[10px] text-gray-500"
                    dir="ltr"
                  >
                    {row.inquiry.request_code}
                  </span>
                )}
              </div>

              {row.lead_time_ranges && row.lead_time_ranges.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {row.lead_time_ranges.map((range, index) => (
                    <span
                      key={range.id ?? index}
                      className="rounded-md border border-gray-200 px-2 py-0.5 text-[10px] text-gray-600"
                    >
                      تا {range.max_quantity} عدد — عادی {range.normal_days} روز /
                      VIP {range.vip_days} روز
                    </span>
                  ))}
                </div>
              )}

              {row.notes && (
                <p className="mt-2 text-xs text-gray-600">{row.notes}</p>
              )}
              {row.not_suppliable_reason && (
                <p className="mt-2 text-xs text-red-600">
                  {row.not_suppliable_reason}
                </p>
              )}
              {row.created_by && (
                <p className="mt-2 text-[10px] text-gray-400">
                  ثبت توسط {row.created_by.name}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
