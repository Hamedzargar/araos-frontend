"use client";

// features/supply-orders/components/supply-request-modal.tsx
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import type { SupplyOrder } from "../types";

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
  const [invoice, setInvoice] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState("");
  const [requestedAmount, setRequestedAmount] = useState("");
  const [notes, setNotes] = useState("");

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
    createRequest.mutate(
      {
        id: order.id,
        payload: {
          invoice_media_id: invoice.id,
          document_amount: doc,
          requested_amount: req,
          notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("درخواست ثبت شد");
          onClose();
        },
        onError: () => toast.error("ثبت درخواست ناموفق بود"),
      }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="ثبت درخواست تامین" size="lg">
      <div className="flex flex-col gap-4">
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
