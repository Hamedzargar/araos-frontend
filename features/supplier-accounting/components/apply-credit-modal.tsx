"use client";

// features/supplier-accounting/components/apply-credit-modal.tsx
import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  useApplySupplierCredit,
  useSupplierAccountingDetail,
} from "../hooks/use-supplier-accounting";
import type { SupplierCredit } from "../types";

const ACTIVE_REQUEST_STATUSES = ["pending", "approved"];

export function ApplyCreditModal({
  open,
  onClose,
  supplierId,
  credit,
}: {
  open: boolean;
  onClose: () => void;
  supplierId: number;
  credit: SupplierCredit | null;
}) {
  const { data, isLoading } = useSupplierAccountingDetail(
    supplierId,
    { status: "all", per_page: 100 },
    open
  );
  const applyCredit = useApplySupplierCredit();

  const [orderId, setOrderId] = useState<number | null>(null);
  const [amount, setAmount] = useState(() =>
    String(credit?.remaining_amount ?? "")
  );

  const candidates = useMemo(
    () =>
      (data?.data.orders ?? []).filter(
        (order) =>
          order.status !== "cancelled" &&
          order.payment_request != null &&
          ACTIVE_REQUEST_STATUSES.includes(order.payment_request.status)
      ),
    [data]
  );

  const options: SelectOption[] = candidates.map((order) => ({
    value: order.id,
    label: `#${order.id} — ${order.product?.name ?? "—"} (مانده ${formatPrice(
      order.remaining_amount
    )} ریال)`,
  }));

  const selectedOrder = candidates.find((order) => order.id === orderId);
  const maxAmount = Math.min(
    credit?.remaining_amount ?? 0,
    selectedOrder?.remaining_amount ?? credit?.remaining_amount ?? 0
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!credit) return;
    const value = Number(amount);
    if (!orderId) {
      toast.error("سفارش تامین را انتخاب کنید");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("مبلغ اعتبار معتبر نیست");
      return;
    }
    if (value > credit.remaining_amount) {
      toast.error("مبلغ از اعتبار باقی‌مانده بیشتر است");
      return;
    }
    applyCredit.mutate(
      { creditId: credit.id, payload: { supply_order_id: orderId, amount: value } },
      {
        onSuccess: () => {
          toast.success("اعتبار اعمال شد");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "اعمال اعتبار ناموفق بود")),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="اعمال اعتبار تامین‌کننده"
      description={
        credit
          ? `اعتبار باقی‌مانده: ${formatPrice(credit.remaining_amount)} ریال`
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="سفارش تامین *">
          {isLoading ? (
            <div className="flex h-10 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-main-500" />
            </div>
          ) : (
            <Select
              options={options}
              value={options.find((option) => option.value === orderId) ?? null}
              onChange={(option) =>
                setOrderId(option ? Number(option.value) : null)
              }
              placeholder="انتخاب سفارش..."
              isDisabled={options.length === 0}
              noOptionsMessage="سفارشی با درخواست پرداخت فعال یافت نشد"
            />
          )}
        </FormField>

        <FormField
          label="مبلغ *"
          hint={
            maxAmount > 0 ? (
              <span className="text-xs text-gray-400">
                حداکثر {formatPrice(maxAmount)} ریال
              </span>
            ) : undefined
          }
        >
          <Input
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="مبلغ اعتبار"
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={applyCredit.isPending || !orderId}
          >
            {applyCredit.isPending ? "در حال اعمال..." : "اعمال اعتبار"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
