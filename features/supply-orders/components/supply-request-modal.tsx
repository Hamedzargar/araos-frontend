"use client";

// features/supply-orders/components/supply-request-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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

/** Supplier submits the purchase invoice + amount in one action (§16.9). */
export function SupplyRequestModal({
  order,
  open,
  onClose,
}: {
  order: SupplyOrder;
  open: boolean;
  onClose: () => void;
}) {
  const { createRequest } = useSupplyOrderMutations();
  const supplierId = order.supplier_id ?? order.supplier?.id ?? 0;
  const { data: bankAccounts } = useSupplierBankAccounts(supplierId, !!supplierId);
  const defaultBankAccount =
    bankAccounts?.find((account) => account.is_default) ?? bankAccounts?.[0] ?? null;
  const supplierProfileIncomplete = order.supplier?.is_profile_completed === false;

  const [invoice, setInvoice] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState("");
  const [requestedAmount, setRequestedAmount] = useState("");
  const [notes, setNotes] = useState("");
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

  const handleSubmit = () => {
    if (!invoice) {
      toast.error("ابتدا فاکتور خرید را بارگذاری کنید");
      return;
    }
    const doc = Number(documentAmount);
    const req = Number(requestedAmount);
    if (!documentAmount || !requestedAmount || Number.isNaN(doc) || Number.isNaN(req)) {
      toast.error("مبلغ فاکتور و مبلغ درخواستی الزامی است");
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

    createRequest.mutate(
      {
        id: order.id,
        payload: {
          invoice_media_id: invoice.id,
          document_amount: doc,
          requested_amount: req,
          notes: notes || null,
          ...bankPayload,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست ثبت شد");
          onClose();
        },
        onError: (error) => {
          if (isSupplierProfileIncomplete(error)) {
            toast.error(
              "پروفایل تأمین‌کننده تکمیل نشده است؛ ابتدا پروفایل را تکمیل کنید"
            );
          } else {
            toast.error(supplyOrderErrorMessage(error, "ثبت درخواست ناموفق بود"));
          }
        },
      }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="ثبت درخواست تامین" size="lg">
      <div className="flex flex-col gap-4">
        {supplierProfileIncomplete && (
          <Alert tone="warning" title="پروفایل تأمین‌کننده تکمیل نشده است">
            برای ثبت درخواست پرداخت، ابتدا پروفایل تأمین‌کننده را تکمیل کنید.
          </Alert>
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-gray-800">فاکتور خرید</span>
          <MediaUploader
            mode="single"
            accept="application/pdf,image/*"
            variant="dropzone"
            dropzoneTitle="آپلود فاکتور"
            value={invoice}
            onSuccess={(data) =>
              setInvoice(Array.isArray(data) ? (data[0] ?? null) : data)
            }
            onRemove={() => setInvoice(null)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              مبلغ فاکتور
            </span>
            <Input
              type="number"
              dir="ltr"
              value={documentAmount}
              onChange={(e) => setDocumentAmount(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-gray-800">
              مبلغ درخواستی
            </span>
            <Input
              type="number"
              dir="ltr"
              value={requestedAmount}
              onChange={(e) => setRequestedAmount(e.target.value)}
            />
          </label>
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
                instanceId="supply-request-bank-account"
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
            disabled={createRequest.isPending}
          >
            {createRequest.isPending ? "در حال ثبت..." : "ثبت درخواست"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
