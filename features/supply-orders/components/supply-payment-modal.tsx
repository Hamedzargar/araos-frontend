"use client";

// features/supply-orders/components/supply-payment-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import type { SupplyOrder } from "../types";

const METHODS = [
  { value: "bank_transfer", label: "انتقال بانکی" },
  { value: "check", label: "چک" },
  { value: "cash", label: "نقدی" },
];

/** Finance records a payment against a supply order (§16.9). */
export function SupplyPaymentModal({
  order,
  open,
  onClose,
}: {
  order: SupplyOrder;
  open: boolean;
  onClose: () => void;
}) {
  const { addPayment } = useSupplyOrderMutations();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      toast.error("مبلغ پرداخت الزامی است");
      return;
    }
    addPayment.mutate(
      {
        id: order.id,
        payload: {
          amount: value,
          method,
          reference: reference || null,
          notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("پرداخت ثبت شد");
          onClose();
        },
        onError: () => toast.error("ثبت پرداخت ناموفق بود"),
      }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="ثبت پرداخت" size="lg">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              مبلغ پرداخت
            </span>
            <Input
              type="number"
              dir="ltr"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              روش پرداخت
            </span>
            <Select
              instanceId="supply-payment-method"
              options={METHODS}
              value={METHODS.find((m) => m.value === method) ?? null}
              onChange={(option) => setMethod(option?.value ?? "bank_transfer")}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-gray-800">
            شماره پیگیری / مرجع
          </span>
          <Input
            dir="ltr"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-gray-800">توضیحات</span>
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={addPayment.isPending}
          >
            {addPayment.isPending ? "در حال ثبت..." : "ثبت پرداخت"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
