"use client";

// features/supply-orders/components/supply-component-info.tsx
import { InfoTile } from "@/components/ui/info-tile";
import { formatPrice } from "@/lib/utils";
import type { SupplyOrderItem } from "../types";

function paymentLabel(status?: "approved" | "pending" | null) {
  if (status === "approved") return "تایید شده";
  if (status === "pending") return "در انتظار";
  return undefined;
}

/** The specs grid (production-warehouse.md §16.4b). */
export function SupplyComponentSpecs({
  item,
  supplierName,
}: {
  item: SupplyOrderItem;
  supplierName?: string | null;
}) {
  const netNeed = item.ordered_quantity ?? item.net_need;

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <InfoTile
        label="پرداخت مشتری"
        value={paymentLabel(item.customer_payment_status)}
      />
      <InfoTile label="تامین‌کننده" value={supplierName} />
      <InfoTile
        label="نیاز خالص"
        value={netNeed != null ? `${netNeed} عدد` : undefined}
      />
      <InfoTile
        label="قیمت ادعایی"
        value={
          item.claimed_price != null
            ? `${formatPrice(item.claimed_price)} ریال`
            : undefined
        }
      />
      <InfoTile
        label="زمان آماده‌سازی (Lead time)"
        value={
          item.lead_time_normal != null
            ? `عادی: ${item.lead_time_normal} روز`
            : undefined
        }
      />
      <InfoTile label="موعد تحویل پروژه" value={item.delivery_date} />
    </div>
  );
}
