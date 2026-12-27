"use client";

// features/supply-orders/components/delayed-receipt-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useSupplierBankAccounts } from "@/features/suppliers/hooks/use-suppliers";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import {
  isSupplierProfileIncomplete,
  supplyOrderErrorMessage,
} from "../lib/supply-order-error";
import type { SupplyOrder } from "../types";
import { normalizeSheba, onlyDigits, shebaDigits } from "@/lib/utils";

/** Cash-mode delayed order: upload a new receipt and replace the total amount. */
export function DelayedReceiptModal({
  order,
  open,
  onClose,
}: {
  order: SupplyOrder;
  open: boolean;
  onClose: () => void;
}) {
  const { createDelayedReceipt } = useSupplyOrderMutations();
  const supplierId = order.supplier_id ?? order.supplier?.id ?? 0;
  const { data: bankAccounts } = useSupplierBankAccounts(supplierId, !!supplierId);
  const defaultBankAccount =
    bankAccounts?.find((account) => account.is_default) ?? bankAccounts?.[0] ?? null;
  const supplierProfileIncomplete = order.supplier?.is_profile_completed === false;

  const [receipt, setReceipt] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState(
    order.document_amount != null ? String(order.document_amount) : ""
  );
  const [requestedAmount, setRequestedAmount] = useState(
    order.requested_amount != null ? String(order.requested_amount) : ""
  );
  const [bankMode, setBankMode] = useState<"saved" | "new">("saved");
  const [bankAccountId, setBankAccountId] = useState<number | null>(null);
  const [bankDraft, setBankDraft] = useState({
    bank_name: "",
    bank_account_holder: "",
    bank_account_number: "",
    bank_card_number: "",
    bank_sheba_number: "",
  });

  const effectiveBankAccountId = bankAccountId ?? defaultBankAccount?.id ?? null;
  const selectedBankAccount =
    bankAccounts?.find((account) => account.id === effectiveBankAccountId) ?? null;

  const requestedExceedsDocument =
    Number(requestedAmount) > Number(documentAmount) &&
    Number(documentAmount) > 0;

  const handleSubmit = () => {
    if (!receipt) {
      toast.error("رسید/فاکتور خرید را بارگذاری کنید.");
      return;
    }
    if (Number(documentAmount) <= 0) {
      toast.error("مبلغ کل فاکتور را وارد کنید.");
      return;
    }
    if (requestedExceedsDocument) {
      toast.error("مبلغ درخواستی نمی‌تواند بیشتر از مبلغ کل فاکتور باشد");
      return;
    }
    if (bankMode === "saved" && !effectiveBankAccountId) {
      toast.error("حساب بانکی را انتخاب کنید");
      return;
    }
    if (
      bankMode === "new" &&
      (!bankDraft.bank_name.trim() || !bankDraft.bank_account_number.trim())
    ) {
      toast.error("اطلاعات حساب بانکی جدید را کامل کنید");
      return;
    }

    const bankPayload =
      bankMode === "new"
        ? {
            bank_name: bankDraft.bank_name || null,
            bank_account_holder: bankDraft.bank_account_holder || null,
            bank_account_number: bankDraft.bank_account_number || null,
            bank_card_number: bankDraft.bank_card_number || null,
            bank_sheba_number: bankDraft.bank_sheba_number || null,
          }
        : { supplier_bank_account_id: effectiveBankAccountId };

    createDelayedReceipt.mutate(
      {
        id: order.id,
        payload: {
          receipt_media_id: receipt.id,
          document_amount: Number(documentAmount),
          requested_amount: requestedAmount ? Number(requestedAmount) : null,
          ...bankPayload,
        },
      },
      {
        onSuccess: () => {
          toast.success("رسید تاخیر ثبت شد");
          onClose();
        },
        onError: (error) => {
          if (isSupplierProfileIncomplete(error)) {
            toast.error(
              "پروفایل تأمین‌کننده تکمیل نشده است؛ ابتدا پروفایل را تکمیل کنید"
            );
          } else {
            toast.error(supplyOrderErrorMessage(error, "ثبت رسید تاخیر ناموفق بود"));
          }
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="بارگذاری رسید تاخیر"
      size="lg"
    >
      <div className="flex flex-col gap-4">
        {supplierProfileIncomplete && (
          <Alert tone="warning" title="پروفایل تأمین‌کننده تکمیل نشده است">
            برای ثبت رسید، ابتدا پروفایل تأمین‌کننده را تکمیل کنید.
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MediaUploader
            mode="single"
            accept="application/pdf,image/*"
            variant="dropzone"
            dropzoneTitle="بارگذاری رسید/فاکتور"
            className="h-full"
            value={receipt}
            onSuccess={(data) =>
              setReceipt(Array.isArray(data) ? (data[0] ?? null) : data)
            }
            onRemove={() => setReceipt(null)}
          />
          <div className="flex flex-col gap-4">
            <FormField label="مبلغ کل فاکتور">
              <PriceInput
                value={documentAmount}
                onValueChange={setDocumentAmount}
                placeholder="مبلغ کل فاکتور"
              />
            </FormField>
            <FormField
              label="مبلغ درخواستی"
              error={
                requestedExceedsDocument
                  ? "مبلغ درخواستی نمی‌تواند بیشتر از مبلغ کل فاکتور باشد"
                  : undefined
              }
            >
              <PriceInput
                value={requestedAmount}
                onValueChange={setRequestedAmount}
                placeholder="مبلغ درخواستی"
              />
            </FormField>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-gray-200 p-4">
          <FormField label="حساب بانکی برای درخواست پرداخت">
            <SegmentedControl
              options={[
                { value: "saved", label: "حساب ثبت‌شده" },
                { value: "new", label: "حساب جدید" },
              ]}
              value={bankMode}
              onChange={(value) => setBankMode(value as "saved" | "new")}
            />
          </FormField>

          {bankMode === "saved" ? (
            <FormField label="انتخاب حساب">
              <Select
                instanceId="delayed-receipt-bank-account"
                placeholder="انتخاب حساب..."
                options={(bankAccounts ?? []).map((account) => ({
                  value: account.id ?? 0,
                  label: `${account.bank_name} - ${account.account_number}`,
                }))}
                value={
                  effectiveBankAccountId
                    ? {
                        value: effectiveBankAccountId,
                        label: selectedBankAccount
                          ? `${selectedBankAccount.bank_name} - ${selectedBankAccount.account_number}`
                          : "",
                      }
                    : null
                }
                onChange={(option) =>
                  setBankAccountId(option ? Number(option.value) : null)
                }
              />
            </FormField>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="نام بانک">
                <Input
                  value={bankDraft.bank_name}
                  onChange={(e) =>
                    setBankDraft((prev) => ({ ...prev, bank_name: e.target.value }))
                  }
                />
              </FormField>
              <FormField label="نام صاحب حساب">
                <Input
                  value={bankDraft.bank_account_holder}
                  onChange={(e) =>
                    setBankDraft((prev) => ({
                      ...prev,
                      bank_account_holder: e.target.value,
                    }))
                  }
                />
              </FormField>
              <FormField label="شماره حساب">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={16}
                  value={bankDraft.bank_account_number}
                  onChange={(e) =>
                    setBankDraft((prev) => ({
                      ...prev,
                      bank_account_number: onlyDigits(e.target.value, 16),
                    }))
                  }
                />
              </FormField>
              <FormField label="شماره کارت">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={16}
                  placeholder="۱۶ رقم"
                  value={bankDraft.bank_card_number}
                  onChange={(e) =>
                    setBankDraft((prev) => ({
                      ...prev,
                      bank_card_number: onlyDigits(e.target.value, 16),
                    }))
                  }
                />
              </FormField>
              <FormField label="شماره شبا">
                {/* sady: پیشوند IR ثابت؛ فقط ۲۴ رقم وارد می‌شود */}
                <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 bg-white focus-within:border-main-500" dir="ltr">
                  <span className="select-none border-r border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-600">
                    IR
                  </span>
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={24}
                    placeholder="۲۴ رقم"
                    className="border-0 shadow-none focus:ring-0"
                    value={shebaDigits(bankDraft.bank_sheba_number)}
                    onChange={(e) =>
                      setBankDraft((prev) => ({
                        ...prev,
                        bank_sheba_number: normalizeSheba(e.target.value),
                      }))
                    }
                  />
                </div>
              </FormField>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={createDelayedReceipt.isPending}
          >
            {createDelayedReceipt.isPending ? "در حال ثبت..." : "ثبت رسید"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
