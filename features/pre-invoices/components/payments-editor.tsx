"use client";

// features/pre-invoices/components/payments-editor.tsx
import { useState } from "react";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateField } from "@/components/ui/date-field";
import { enumLabel } from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import type { MediaItem } from "@/features/media/types";
import type {
  PaymentDraft,
  PaymentInput,
  PaymentMethod,
  PaymentMethodFields as PaymentMethodFieldsValue,
  PaymentMode,
} from "../types";
import { PAYMENT_METHODS } from "../types";
import { useBankAccounts } from "../hooks/use-pre-invoices";

/** The default (empty) payment for a fresh checkout. */
export function defaultPayment(): PaymentDraft {
  return {
    method: "cash",
    percentage: 40,
    bank_account_id: null,
    payment_date: "",
    check_number: "",
    check_due_date: "",
    transfer_reference: "",
    receipt_media_id: null,
    receipt_url: null,
  };
}

/**
 * Maps the editor payment to the wire payload. `role` is derived server-side.
 * For a full payment the amount is omitted (the server uses the whole total);
 * for an advance it is the chosen percentage of the total.
 */
export function toPaymentInput(
  draft: PaymentDraft,
  { paymentMode, total }: { paymentMode: PaymentMode; total: number | null }
): PaymentInput {
  const amount =
    paymentMode === "advance" && total != null
      ? Math.round((total * draft.percentage) / 100)
      : null;

  return {
    method: draft.method,
    amount,
    receipt_media_id: draft.receipt_media_id,
    payment_date: draft.payment_date || null,
    bank_account_id: draft.method === "cash" ? null : draft.bank_account_id,
    check_number: draft.method === "check" ? draft.check_number || null : null,
    check_due_date:
      draft.method === "check" ? draft.check_due_date || null : null,
    transfer_reference:
      draft.method === "bank_transfer" ? draft.transfer_reference || null : null,
  };
}

interface PaymentMethodFieldsProps {
  value: PaymentMethodFieldsValue;
  onPatch: (next: Partial<PaymentMethodFieldsValue>) => void;
}

/** Method-specific fields (bank/check/transfer), shared by both payment forms. */
export function PaymentMethodFields({
  value,
  onPatch,
}: PaymentMethodFieldsProps) {
  const { data: bankAccounts } = useBankAccounts();
  const [media, setMedia] = useState<MediaItem | null>(
    value.receipt_url && value.receipt_media_id
      ? { id: value.receipt_media_id, url: value.receipt_url }
      : null
  );

  const bankOptions = (bankAccounts ?? []).map((account) => ({
    value: account.id,
    label: account.label,
  }));

  return (
    <>
      <FormField label="تاریخ پرداخت">
        <DateField
          value={value.payment_date}
          onChange={(next) => onPatch({ payment_date: next })}
        />
      </FormField>

      {value.method !== "cash" && (
        <FormField label="بانک مقصد">
          <Select
            instanceId="payment-bank-account"
            isClearable
            placeholder="انتخاب حساب..."
            options={bankOptions}
            value={
              bankOptions.find((o) => o.value === value.bank_account_id) ?? null
            }
            onChange={(opt) =>
              onPatch({ bank_account_id: opt ? String(opt.value) : null })
            }
          />
        </FormField>
      )}

      {value.method === "check" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="شماره چک *">
            <Input
              dir="ltr"
              value={value.check_number}
              onChange={(e) => onPatch({ check_number: e.target.value })}
            />
          </FormField>
          <FormField label="تاریخ سررسید چک *">
            <DateField
              value={value.check_due_date}
              onChange={(next) => onPatch({ check_due_date: next })}
            />
          </FormField>
        </div>
      )}

      {value.method === "bank_transfer" && (
        <FormField label="شماره پیگیری انتقال *">
          <Input
            dir="ltr"
            value={value.transfer_reference}
            onChange={(e) => onPatch({ transfer_reference: e.target.value })}
          />
        </FormField>
      )}

      <FormField label="رسید پرداخت *">
        <MediaUploader
          mode="single"
          accept="image/*,application/pdf"
          value={media}
          onSuccess={(data) => {
            const item = Array.isArray(data) ? data[0] : data;
            setMedia(item);
            onPatch({
              receipt_media_id: item.id,
              receipt_url: item.url,
            });
          }}
          onRemove={() => {
            setMedia(null);
            onPatch({ receipt_media_id: null, receipt_url: null });
          }}
        />
      </FormField>
    </>
  );
}

interface PaymentEditorProps {
  payment: PaymentDraft;
  paymentMode: PaymentMode;
  /** Order total (toman) from the preview; drives the advance amount. */
  total: number | null;
  onChange: (payment: PaymentDraft) => void;
}

/** Single-payment editor used at checkout (exactly one row per order). */
export function PaymentEditor({
  payment,
  paymentMode,
  total,
  onChange,
}: PaymentEditorProps) {
  const patch = (next: Partial<PaymentDraft>) =>
    onChange({ ...payment, ...next });

  const advanceAmount =
    total != null ? Math.round((total * payment.percentage) / 100) : null;
  const remaining =
    total != null && advanceAmount != null ? total - advanceAmount : null;

  return (
    <div className="space-y-3 rounded-lg border border-gray-100 p-4">
      <FormField label="روش پرداخت *">
        <Select
          instanceId="payment-method"
          options={PAYMENT_METHODS.map((o) => ({
            value: o.value,
            label: o.label,
          }))}
          value={{
            value: payment.method,
            label: enumLabel(PAYMENT_METHODS, payment.method),
          }}
          onChange={(opt) =>
            patch({ method: (opt?.value as PaymentMethod) ?? "cash" })
          }
        />
      </FormField>

      {paymentMode === "advance" && (
        <div className="space-y-2 rounded-lg bg-gray-50 p-3">
          <FormField label="درصد پیش‌پرداخت *">
            <Input
              type="number"
              dir="ltr"
              min={1}
              max={100}
              value={payment.percentage}
              onChange={(e) =>
                patch({
                  percentage: Math.max(
                    0,
                    Math.min(100, Number(e.target.value) || 0)
                  ),
                })
              }
            />
          </FormField>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">مبلغ پیش‌پرداخت</span>
            <span className="font-bold text-gray-900">
              {advanceAmount != null
                ? `${formatPrice(advanceAmount)} تومان`
                : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">مانده</span>
            <span className="font-bold text-gray-900">
              {remaining != null ? `${formatPrice(remaining)} تومان` : "—"}
            </span>
          </div>
        </div>
      )}

      <PaymentMethodFields value={payment} onPatch={patch} />
    </div>
  );
}
