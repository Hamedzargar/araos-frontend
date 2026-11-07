// features/sales-coupons/components/return-coupon-modal.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { SalesCoupon } from "../types";

interface ReturnCouponModalProps {
  coupon: SalesCoupon | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export function ReturnCouponModal({
  coupon,
  onClose,
  onConfirm,
  isPending,
}: ReturnCouponModalProps) {
  return (
    <Modal
      open={!!coupon}
      onClose={onClose}
      title="بازگشت کد تخفیف"
      description="با بازگشت کد، مبلغ آن به بودجه فصل بازگردانده می‌شود."
    >
      <div className="flex flex-col gap-5">
        <p className="text-right text-sm text-gray-700">
          آیا از بازگشت کد تخفیف{" "}
          <span className="font-mono font-bold" dir="ltr">
            {coupon?.code}
          </span>{" "}
          مطمئن هستید؟
        </p>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            انصراف
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isPending}>
            {isPending ? "در حال بازگشت..." : "بازگشت کد"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
