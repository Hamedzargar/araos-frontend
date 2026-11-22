"use client";

// features/supply-orders/components/delayed-receipt-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import type { SupplyOrder } from "../types";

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
  const [receipt, setReceipt] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState(
    order.document_amount != null ? String(order.document_amount) : ""
  );
  const [requestedAmount, setRequestedAmount] = useState(
    order.requested_amount != null ? String(order.requested_amount) : ""
  );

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
    createDelayedReceipt.mutate(
      {
        id: order.id,
        payload: {
          receipt_media_id: receipt.id,
          document_amount: Number(documentAmount),
          requested_amount: requestedAmount ? Number(requestedAmount) : null,
        },
      },
      {
        onSuccess: () => {
          toast.success("رسید تاخیر ثبت شد");
          onClose();
        },
        onError: () => toast.error("ثبت رسید تاخیر ناموفق بود"),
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
