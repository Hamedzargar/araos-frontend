// features/credits/components/signed-document-upload-modal.tsx
"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import { useCreditMutations } from "../hooks/use-credits";
import type { Credit } from "../types";

function DetailRow({
  label,
  value,
  striped,
}: {
  label: string;
  value: React.ReactNode;
  striped?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between p-3 ${
        striped ? "bg-gray-50/50" : "bg-white"
      }`}
    >
      <span className="text-xs font-medium text-gray-800">{label}</span>
      <span className="text-xs font-bold text-gray-900">{value}</span>
    </div>
  );
}

interface SignedDocumentUploadModalProps {
  credit: Credit | null;
  onClose: () => void;
}

export function SignedDocumentUploadModal({
  credit,
  onClose,
}: SignedDocumentUploadModalProps) {
  const { uploadSignedDocument } = useCreditMutations();
  const [media, setMedia] = useState<MediaItem | null>(null);

  const handleClose = () => {
    setMedia(null);
    onClose();
  };

  const handleSubmit = () => {
    if (!credit || !media) {
      toast.error("فرم تایید مشتری را بارگذاری کنید.");
      return;
    }
    uploadSignedDocument.mutate(
      {
        creditId: credit.id,
        payload: { signed_media_id: media.id },
      },
      {
        onSuccess: () => {
          toast.success("فرم تایید مشتری ارسال شد.");
          handleClose();
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "بارگذاری فرم تایید ناموفق بود.")
          ),
      }
    );
  };

  return (
    <Modal
      open={!!credit}
      onClose={handleClose}
      title="تایید درخواست اعتبار از سمت مشتری"
      size="lg"
    >
      {credit && (
        <div className="flex flex-col gap-6">
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <DetailRow
              label="سفارش"
              value={
                credit.invoice?.items?.[0]?.bundle?.name ??
                credit.invoice?.number ??
                credit.invoice?.pre_invoice_code ??
                "—"
              }
            />
            <DetailRow
              label="مشتری"
              value={credit.customer?.legal_name ?? "—"}
              striped
            />
            <DetailRow
              label="مبلغ اعتبار"
              value={`${formatPrice(credit.requested_amount)} ریال`}
            />
            <DetailRow
              label="تاریخ سررسید"
              value={credit.due_date}
              striped
            />
            <DetailRow
              label="نام تاییدکننده"
              value={credit.customer_name ?? "—"}
            />
            <DetailRow
              label="شماره همراه"
              value={
                <span className="font-mono" dir="ltr">
                  {credit.customer_phone ?? "—"}
                </span>
              }
              striped
            />
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-right text-sm font-bold text-gray-900">
              فرم تایید مشتری را آپلود کنید.
            </h3>
            <MediaUploader
              mode="single"
              variant="dropzone"
              accept="image/jpeg,image/png"
              maxSizeMb={10}
              value={media}
              onSuccess={(item) => setMedia(item as MediaItem)}
              onRemove={() => setMedia(null)}
              dropzoneTitle="بارگذاری فرم تایید مشتری"
              hint="فرمت‌های مجاز: JPG, PNG | حداکثر ۱۰ مگابایت"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="border-gray-800 text-gray-900"
              onClick={handleClose}
              disabled={uploadSignedDocument.isPending}
            >
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={uploadSignedDocument.isPending || !media}
            >
              {uploadSignedDocument.isPending
                ? "در حال ارسال..."
                : "تایید و ارسال به مالی"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
