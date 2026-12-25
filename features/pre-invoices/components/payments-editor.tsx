"use client";

// features/pre-invoices/components/payments-editor.tsx
import { useMemo, useState } from "react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateField } from "@/components/ui/date-field";
import { toEnglishDigits } from "@/lib/utils";
import type { MediaItem } from "@/features/media/types";
import type { PaymentMethodFields as PaymentMethodFieldsValue } from "../types";
import { useBankAccounts } from "../hooks/use-pre-invoices";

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
  const today = useMemo(
    () =>
      toEnglishDigits(
        new DateObject({ calendar: persian, locale: persian_fa }).format(
          "YYYY/MM/DD"
        )
      ),
    []
  );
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
          maxDate={today}
        />
      </FormField>

      {value.method !== "cash" && value.method !== "wallet" && (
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
          {/* sady: شماره پیگیری انتقال فقط رقم؛ ارقام فارسی/عربی به لاتین تبدیل می‌شوند */}
          <Input
            dir="ltr"
            inputMode="numeric"
            value={value.transfer_reference}
            onChange={(e) =>
              onPatch({
                transfer_reference: toEnglishDigits(e.target.value).replace(/\D/g, ""),
              })
            }
          />
        </FormField>
      )}

      {value.method !== "wallet" && (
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
      )}
    </>
  );
}
