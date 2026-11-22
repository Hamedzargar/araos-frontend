"use client";

// features/supply-orders/components/invoice-upload-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { Select } from "@/components/ui/select";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import type { InvoiceType, SupplyOrder } from "../types";

const INVOICE_TYPE_OPTIONS = [
  { value: "official", label: "رسمی" },
  { value: "unofficial", label: "غیررسمی" },
];

/**
 * Credit/term invoice upload: the dedicated step for orders that didn't attach
 * the invoice during buying. Saves the invoice + amounts; the stage is then
 * completed by the backend flow.
 */
export function InvoiceUploadModal({
  order,
  open,
  onClose,
}: {
  order: SupplyOrder;
  open: boolean;
  onClose: () => void;
}) {
  const { updateSettlement } = useSupplyOrderMutations();
  const [invoice, setInvoice] = useState<MediaItem | null>(() =>
    order.invoice_media
      ? {
          id: order.invoice_media.id,
          url: order.invoice_media.url,
          file_name: order.invoice_media.file_name ?? undefined,
        }
      : null
  );
  const [documentAmount, setDocumentAmount] = useState(
    order.document_amount != null ? String(order.document_amount) : ""
  );
  const [requestedAmount, setRequestedAmount] = useState(
    order.requested_amount != null ? String(order.requested_amount) : ""
  );
  const [invoiceType, setInvoiceType] = useState<InvoiceType>(
    order.invoice_type ?? "unofficial"
  );

  const requestedExceedsDocument =
    Number(requestedAmount) > Number(documentAmount) &&
    Number(documentAmount) > 0;

  const pending = updateSettlement.isPending;

  const handleSubmit = async () => {
    if (!invoice) {
      toast.error("ابتدا فاکتور خرید را بارگذاری کنید");
      return;
    }
    if (Number(documentAmount) < 1) {
      toast.error("مبلغ کل فاکتور ارسالی را وارد کنید");
      return;
    }
    if (Number(requestedAmount) < 1) {
      toast.error("مبلغ درخواستی را وارد کنید");
      return;
    }
    if (requestedExceedsDocument) {
      toast.error("مبلغ درخواستی نمی‌تواند بیشتر از مبلغ کل فاکتور باشد");
      return;
    }

    try {
      await updateSettlement.mutateAsync({
        id: order.id,
        payload: {
          invoice_media_id: invoice.id,
          document_amount: Number(documentAmount),
          requested_amount: Number(requestedAmount),
          invoice_type: invoiceType,
        },
      });
      toast.success("فاکتور ثبت شد و مرحله تکمیل شد");
      onClose();
    } catch {
      toast.error("ثبت فاکتور ناموفق بود");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="بارگذاری فاکتور" size="lg">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MediaUploader
            mode="single"
            accept="application/pdf,image/*"
            variant="dropzone"
            dropzoneTitle="آپلود فاکتور"
            className="h-full"
            value={invoice}
            onSuccess={(data) =>
              setInvoice(Array.isArray(data) ? (data[0] ?? null) : data)
            }
            onRemove={() => setInvoice(null)}
          />
          <div className="flex flex-col gap-4">
            <FormField label="مبلغ کل فاکتور ارسالی">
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
            <FormField label="نوع فاکتور">
              <Select
                instanceId="credit-invoice-type"
                placeholder="انتخاب کنید..."
                options={INVOICE_TYPE_OPTIONS}
                value={
                  INVOICE_TYPE_OPTIONS.find(
                    (option) => option.value === invoiceType
                  ) ?? null
                }
                onChange={(option) =>
                  setInvoiceType(
                    (option?.value as InvoiceType | undefined) ?? "unofficial"
                  )
                }
              />
            </FormField>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button variant="default" onClick={handleSubmit} disabled={pending}>
            {pending ? "در حال ثبت..." : "ثبت فاکتور"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
