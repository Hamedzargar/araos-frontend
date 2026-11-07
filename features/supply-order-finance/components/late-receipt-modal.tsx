// features/supply-order-finance/components/late-receipt-modal.tsx
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { PriceInput } from "@/components/ui/price-input";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useSupplyPaymentRequestMutations } from "../hooks/use-supply-order-finance";
import type { SupplyPaymentRequest } from "../types";

interface LateReceiptModalProps {
  request: SupplyPaymentRequest | null;
  onClose: () => void;
}

export function LateReceiptModal({
  request,
  onClose,
}: LateReceiptModalProps) {
  const { lateReceipt } = useSupplyPaymentRequestMutations();
  const [media, setMedia] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState("");

  const handleClose = () => {
    setMedia(null);
    setDocumentAmount("");
    onClose();
  };

  const handleSubmit = () => {
    if (!request?.supply_order?.id) return;
    if (!media) {
      toast.error("فاکتور خرید را بارگذاری کنید.");
      return;
    }
    if (Number(documentAmount) < 1) {
      toast.error("مبلغ فاکتور را وارد کنید.");
      return;
    }
    lateReceipt.mutate(
      {
        orderId: request.supply_order.id,
        requestId: request.id,
        payload: {
          receipt_media_id: media.id,
          document_amount: Number(documentAmount),
        },
      },
      {
        onSuccess: () => {
          toast.success("فاکتور خرید ثبت شد.");
          handleClose();
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "ثبت فاکتور خرید ناموفق بود.")
          ),
      }
    );
  };

  return (
    <Modal
      open={!!request}
      onClose={handleClose}
      title="ثبت فاکتور خرید"
      description="برای درخواست‌های تایید خودکار، فاکتور خرید را ثبت کنید."
    >
      <div className="flex flex-col gap-4">
        <FormField label="مبلغ فاکتور">
          <PriceInput
            value={documentAmount}
            onValueChange={setDocumentAmount}
            placeholder="مبلغ فاکتور"
          />
        </FormField>

        <MediaUploader
          mode="single"
          variant="dropzone"
          accept="application/pdf,image/*"
          value={media}
          onSuccess={(data) =>
            setMedia(Array.isArray(data) ? (data[0] ?? null) : data)
          }
          onRemove={() => setMedia(null)}
          dropzoneTitle="بارگذاری فاکتور خرید"
        />

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={lateReceipt.isPending}
          >
            انصراف
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={lateReceipt.isPending}
          >
            {lateReceipt.isPending ? "در حال ثبت..." : "ثبت فاکتور"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
