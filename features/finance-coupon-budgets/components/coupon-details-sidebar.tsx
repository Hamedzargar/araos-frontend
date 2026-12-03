// features/finance-coupon-budgets/components/coupon-details-sidebar.tsx
"use client";

import { ImageIcon, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { InfoTile } from "@/components/ui/info-tile";
import { MediaImage } from "@/components/ui/media-image";
import { useCouponLedger } from "../hooks/use-coupon-budgets";
import {
  formatRial,
  type CouponCustomerSummary,
  type CouponLedgerRow,
  type CouponQuarter,
  type CouponStatus,
} from "../types";

const STATUS_TONE: Record<
  CouponStatus,
  "green" | "amber" | "gray"
> = {
  used: "green",
  unused: "amber",
  returned: "gray",
  cancelled: "gray",
};

const STATUS_LABEL: Record<CouponStatus, string> = {
  used: "تخفیف استفاده شده",
  unused: "تخفیف رزرو شده",
  returned: "بازگشت بودجه",
  cancelled: "لغو شده",
};

function OrderCard({ row }: { row: CouponLedgerRow }) {
  const item = row.order?.items?.[0];
  const bundle = item?.bundle;

  return (
    <div className="flex gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f1f3f5] text-gray-400">
        {bundle?.featured_image ? (
          <MediaImage
            src={bundle.featured_image}
            alt={bundle.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <ImageIcon className="h-6 w-6" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="text-right">
            <h3 className="mb-1 text-sm font-bold text-gray-900">
              {bundle?.name ?? row.order?.number ?? "—"}
            </h3>
            <p className="text-[10px] text-gray-500">
              {bundle?.description ?? "—"}
            </p>
          </div>
          <Badge
            tone={STATUS_TONE[row.status]}
            className="whitespace-nowrap px-2 py-1 text-[10px]"
          >
            {STATUS_LABEL[row.status] ?? row.status_label}
          </Badge>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-2 text-xs sm:flex-row sm:items-center">
          <div className="flex gap-4 text-gray-600">
            <span>
              تعداد:{" "}
              <span className="font-bold text-gray-900">
                {item?.quantity ?? 0} عدد
              </span>
            </span>
            <span>
              مبلغ سفارش:{" "}
              <span className="font-bold text-gray-900">
                {formatRial(row.order_amount)}
              </span>
            </span>
          </div>
          <div className="font-bold text-gray-900">
            مبلغ تخفیف: {formatRial(row.discount_amount)}
          </div>
        </div>
      </div>
    </div>
  );
}

interface CouponDetailsSidebarProps {
  customer: CouponCustomerSummary;
  year?: number;
  quarter?: CouponQuarter;
  onClose: () => void;
}

export function CouponDetailsSidebar({
  customer,
  year,
  quarter,
  onClose,
}: CouponDetailsSidebarProps) {
  const { data, isLoading } = useCouponLedger({
    customer_id: customer.customer_id,
    year,
    quarter,
    per_page: 50,
  });
  const rows = data?.data ?? [];

  return (
    <Drawer
      open
      onClose={onClose}
      title="جزییات تخفیف"
      side="start"
      size="lg"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <InfoTile label="مشتری" value={customer.customer} />
          <InfoTile label="سال" value={year ?? "—"} />
          <InfoTile
            label="فصل"
            value={
              quarter
                ? ["", "بهار", "تابستان", "پاییز", "زمستان"][quarter]
                : "همه فصل‌ها"
            }
          />
          <InfoTile
            label="جمع مبلغ سفارش‌ها"
            value={formatRial(customer.total_order_amount)}
          />
          <InfoTile
            label="مبلغ تخفیف دریافت شده"
            value={formatRial(customer.discount_received)}
          />
          <InfoTile
            label="فصل مصرف"
            value={
              customer.seasons.length > 0
                ? customer.seasons.join("، ")
                : "—"
            }
          />
        </div>

        <div className="my-2 h-px w-full bg-gray-200" />

        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-main-500" />
          </div>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">
            سفارشی برای این مشتری یافت نشد.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {rows.map((row) => (
              <OrderCard key={row.id} row={row} />
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}
