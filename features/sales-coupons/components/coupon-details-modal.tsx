// features/sales-coupons/components/coupon-details-modal.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { InfoRow } from "@/components/ui/info-row";
import { Modal } from "@/components/ui/modal";
import { formatRial } from "@/features/finance-coupon-budgets/types";
import {
  SALES_COUPON_STATUS_LABELS,
  SALES_COUPON_STATUS_TONES,
  type SalesCoupon,
} from "../types";

interface CouponDetailsModalProps {
  coupon: SalesCoupon | null;
  onClose: () => void;
}

export function CouponDetailsModal({
  coupon,
  onClose,
}: CouponDetailsModalProps) {
  return (
    <Modal
      open={!!coupon}
      onClose={onClose}
      title="جزییات کد تخفیف"
      size="lg"
    >
      {coupon && (
        <div className="flex flex-col gap-1">
          <InfoRow
            label="کد تخفیف"
            value={
              <span className="flex items-center gap-2 font-mono" dir="ltr">
                {coupon.code}
                <CopyButton
                  value={coupon.code}
                  label="کپی کد تخفیف"
                  successMessage="کد تخفیف کپی شد."
                />
              </span>
            }
          />
          <InfoRow label="مبلغ تخفیف" value={formatRial(coupon.amount)} />
          <InfoRow
            label="وضعیت"
            value={
              <Badge
                tone={SALES_COUPON_STATUS_TONES[coupon.status]}
                className="w-max whitespace-nowrap"
              >
                {coupon.status_label ||
                  SALES_COUPON_STATUS_LABELS[coupon.status]}
              </Badge>
            }
          />
          <InfoRow
            label="بودجه"
            value={
              coupon.budget
                ? `${coupon.budget.quarter_label} ${coupon.budget.year}`
                : "—"
            }
          />
          <InfoRow
            label="مشتری"
            value={coupon.customer?.legal_name ?? "—"}
          />
          <InfoRow
            label="سفارش"
            value={
              coupon.invoice?.number ?? coupon.invoice?.id ?? "—"
            }
          />
          <InfoRow label="تاریخ ایجاد" value={coupon.created_at} />
          <InfoRow label="تاریخ مصرف" value={coupon.used_at ?? "—"} />
          <InfoRow label="تاریخ بازگشت" value={coupon.returned_at ?? "—"} />
        </div>
      )}
    </Modal>
  );
}
