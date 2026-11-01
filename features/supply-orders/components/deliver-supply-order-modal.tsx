"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import type { SupplyOrder } from "../types";

interface DeliverSupplyOrderModalProps {
  order: SupplyOrder | null;
  onClose: () => void;
}

/** Records a delivery for the order's single component (per-product order). */
export function DeliverSupplyOrderModal({
  order,
  onClose,
}: DeliverSupplyOrderModalProps) {
  const { data: detail, isLoading } = useSupplyOrder(order?.id ?? 0);
  const { deliver } = useSupplyOrderMutations();
  const [quantity, setQuantity] = useState(0);
  const [syncedOrderId, setSyncedOrderId] = useState<number | null>(null);

  const item = detail?.component ?? null;

  // Seed the quantity with the remaining amount once the order loads.
  if (detail && detail.id !== syncedOrderId) {
    setSyncedOrderId(detail.id);
    setQuantity(
      detail.component
        ? detail.component.quantity - detail.component.delivered_quantity
        : 0
    );
  }

  const handleSubmit = () => {
    if (!order || !item) return;
    const remaining = item.quantity - item.delivered_quantity;
    const isFull = quantity >= remaining;
    // The API expects the cumulative delivered total, not this call's amount.
    const payload = isFull
      ? undefined
      : {
          items: [
            {
              id: item.id,
              delivered_quantity: item.delivered_quantity + quantity,
            },
          ],
        };

    deliver.mutate(
      { id: order.id, payload },
      {
        onSuccess: () => {
          toast.success("تحویل ثبت شد");
          onClose();
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    );
  };

  const remaining = item ? item.quantity - item.delivered_quantity : 0;

  return (
    <Modal open={!!order} onClose={onClose} title="ثبت تحویل سفارش" size="lg">
      {isLoading || !item ? (
        <p className="text-sm text-gray-500">در حال دریافت اقلام...</p>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">
            مقدار تحویل این مرحله را وارد کنید. خالی گذاشتن مقدار پیش‌فرض، تحویل
            کامل را ثبت می‌کند.
          </p>
          <div className="rounded-lg border border-gray-200 p-3">
            <div className="flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-gray-900">
                  {item.product?.name ?? item.product_name ?? "—"}
                </p>
                <p className="text-xs text-gray-500">
                  سفارش: {item.quantity} — تحویل‌شده: {item.delivered_quantity}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={remaining}
                  dir="ltr"
                  className="w-24"
                  value={quantity}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                />
                <span className="text-xs text-gray-500">از {remaining}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              انصراف
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSubmit}
              disabled={deliver.isPending}
            >
              {deliver.isPending ? "در حال ثبت..." : "ثبت تحویل"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
