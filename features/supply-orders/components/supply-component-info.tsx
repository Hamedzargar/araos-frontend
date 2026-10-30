"use client";

// features/supply-orders/components/supply-component-info.tsx
import { Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { MediaImage } from "@/components/ui/media-image";
import { formatPrice } from "@/lib/utils";
import type { SupplyOrderItem } from "../types";

function paymentLabel(status?: "approved" | "pending" | null) {
  if (status === "approved") return "تایید شده";
  if (status === "pending") return "در انتظار";
  return undefined;
}

/** Product header read from the product record (production-warehouse.md §16.4b). */
export function SupplyComponentHeader({
  item,
  onDetails,
}: {
  item: SupplyOrderItem;
  onDetails?: () => void;
}) {
  const product = item.product;
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="flex items-center gap-4">
        <div className="text-right">
          <h3 className="mb-1 text-base font-bold text-gray-900">
            مشخصات کالا (خوانده‌شده از شناسنامه محصول)
          </h3>
          <div className="mb-2 text-sm font-bold text-gray-800">
            {product?.name ?? item.product_name ?? "—"}
          </div>
          <div className="text-xs text-gray-600">
            کد کالا:{" "}
            <span className="font-medium text-gray-900" dir="ltr">
              {product?.sku ?? "—"}
            </span>
          </div>
          <div className="mt-1 text-xs text-gray-600">
            دسته‌بندی: {product?.category_path ?? product?.category?.name ?? "—"}
          </div>
        </div>
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-gray-400">
          {product?.image ? (
            <MediaImage
              src={product.image}
              alt={product.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6" />
          )}
        </div>
      </div>

      {onDetails && (
        <Button variant="outline" size="sm" onClick={onDetails}>
          جزییات بیشتر
        </Button>
      )}
    </div>
  );
}

/** The specs grid (production-warehouse.md §16.4b). */
export function SupplyComponentSpecs({
  item,
  supplierName,
}: {
  item: SupplyOrderItem;
  supplierName?: string | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <InfoTile
        label="پرداخت مشتری"
        value={paymentLabel(item.customer_payment_status)}
      />
      <InfoTile label="تامین‌کننده" value={supplierName} />
      <InfoTile
        label="نیاز خالص"
        value={item.net_need != null ? `${item.net_need} عدد` : undefined}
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
