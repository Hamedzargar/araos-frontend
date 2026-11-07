// features/credits/components/pay-payment-modal.tsx
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PaymentMethodFields } from "@/features/pre-invoices/components/payments-editor";
import {
  PAYMENT_METHODS,
  type PaymentMethod,
  type PaymentMethodFields as PaymentMethodFieldsValue,
} from "@/features/pre-invoices/types";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import { usePayPayment } from "../hooks/use-credits";
import type { FinanceDuePayment } from "../types";

function emptyFields(): PaymentMethodFieldsValue {
  return {
    method: "bank_transfer",
    bank_account_id: null,
    payment_date: "",
    check_number: "",
    check_due_date: "",
    transfer_reference: "",
    receipt_media_id: null,
    receipt_url: null,
  };
}

interface PayPaymentModalProps {
  payment: FinanceDuePayment | null;
  onClose: () => void;
}

export function PayPaymentModal({ payment, onClose }: PayPaymentModalProps) {
  const payPayment = usePayPayment();
  const [fields, setFields] = useState<PaymentMethodFieldsValue>(emptyFields);
  const [notes, setNotes] = useState("");

  const handleClose = () => {
    setFields(emptyFields());
    setNotes("");
    onClose();
  };

  const handleSubmit = () => {
    if (!payment) return;
    payPayment.mutate(
      {
        paymentId: payment.id,
        payload: {
          method: fields.method,
          payment_date: fields.payment_date || null,
          notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("پرداخت ثبت شد.");
          handleClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت پرداخت ناموفق بود.")),
      }
    );
  };

  return (
    <Modal
      open={!!payment}
      onClose={handleClose}
      title="ثبت پرداخت"
      description="پرداخت بدهی انتخاب‌شده را ثبت کنید."
      size="lg"
    >
      {payment && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-[#f8f9fa] p-3 text-xs">
            <span className="text-gray-500">مبلغ قابل پرداخت</span>
            <span className="font-bold text-gray-900">
              {formatPrice(payment.remaining_amount ?? payment.amount)} تومان
            </span>
          </div>

          <FormField label="روش پرداخت *">
            <Select
              instanceId="finance-pay-method"
              options={PAYMENT_METHODS.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
              value={{
                value: fields.method,
                label:
                  PAYMENT_METHODS.find(
                    (option) => option.value === fields.method
                  )?.label ?? "",
              }}
              onChange={(option) =>
                setFields((prev) => ({
                  ...prev,
                  method: (option?.value as PaymentMethod) ?? "bank_transfer",
                }))
              }
            />
          </FormField>

          <PaymentMethodFields
            value={fields}
            onPatch={(next) => setFields((prev) => ({ ...prev, ...next }))}
          />

          <FormField label="توضیحات">
            <Textarea
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="توضیحات تکمیلی"
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={payPayment.isPending}
            >
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={payPayment.isPending}
            >
              {payPayment.isPending ? "در حال ثبت..." : "ثبت پرداخت"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
