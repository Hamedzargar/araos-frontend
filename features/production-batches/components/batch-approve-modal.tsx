"use client";

// features/production-batches/components/batch-approve-modal.tsx
import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { toast } from "react-toastify";
import { ApprovalQuantities } from "@/components/ui/approval-quantities";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { getApiFieldErrors } from "@/lib/api-error";
import {
  createApprovalState,
  type ApprovalState,
} from "@/lib/approval-quantities";
import { useApproveBatchItems } from "../hooks/use-production-batches";
import type { ProductionBatch } from "../types";

interface BatchApproveModalProps {
  open: boolean;
  onClose: () => void;
  batch: ProductionBatch | null;
  onApproved: () => void;
}

/** sady: مودال تایید اقلام BOM — هر محصول در باکس مستقل و زیر هم */
export function BatchApproveModal({
  open,
  onClose,
  batch,
  onApproved,
}: BatchApproveModalProps) {
  const approve = useApproveBatchItems();
  const [approvals, setApprovals] = useState<Record<number, ApprovalState>>({});

  const approvalFor = (itemId: number, required: number): ApprovalState =>
    approvals[itemId] ?? createApprovalState(required);

  const handleSubmit = () => {
    if (!batch) return;
    approve.mutate(
      {
        id: batch.id,
        payload: {
          items: (batch.items ?? []).map((item) => {
            const approval = approvalFor(item.id, item.required_quantity);
            return {
              product_id: item.product_id,
              accepted_quantity: Number(approval.accepted) || 0,
              missing_quantity: Number(approval.missing) || 0,
              damaged_quantity: Number(approval.damaged) || 0,
            };
          }),
        },
      },
      {
        onSuccess: () => {
          toast.success("اقلام BOM تایید شد");
          onApproved();
          onClose();
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          toast.error(fieldErrors.brief ?? "ثبت ناموفق بود");
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!approve.isPending) onClose();
      }}
      title="تایید اقلام BOM"
      description={batch?.bundle?.name}
      size="lg"
    >
      <div className="flex flex-col gap-4">
        {(batch?.items ?? []).map((item) => {
          const approval = approvalFor(item.id, item.required_quantity);
          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4"
            >
              {/* sady: هدر باکس با عکس و نام محصول مرتبط با همان کالا */}
              <div className="flex items-start gap-3 border-b border-gray-100 pb-3">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 text-gray-400">
                  {item.product?.featured_image ? (
                    <MediaImage
                      src={item.product.featured_image}
                      alt={item.product.name ?? "محصول"}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-5 w-5" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
                  <span className="text-sm font-bold text-gray-900">
                    {item.product?.name ?? `#${item.product_id}`}
                  </span>
                  {item.product?.sku && (
                    <span className="text-[10px] text-gray-400" dir="ltr">
                      {item.product.sku}
                    </span>
                  )}
                  {/* sady: فونت مقادیر دو پوینت بزرگ‌تر شد */}
                  <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] font-medium text-gray-600">
                    {item.per_product_quantity != null && (
                      <span>تعداد در محصول: {item.per_product_quantity}</span>
                    )}
                    <span>مقدار مورد نیاز: {item.required_quantity}</span>
                    {item.reserved_quantity != null && (
                      <span>رزروشده: {item.reserved_quantity}</span>
                    )}
                    {item.shortage_quantity != null &&
                      item.shortage_quantity > 0 && (
                        <span className="text-red-600">
                          کسری: {item.shortage_quantity}
                        </span>
                      )}
                  </div>
                </div>
              </div>

              <ApprovalQuantities
                total={item.required_quantity}
                value={approval}
                onChange={(next) =>
                  setApprovals((prev) => ({
                    ...prev,
                    [item.id]: next,
                  }))
                }
                disabled={approve.isPending}
              />
            </div>
          );
        })}

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button
            type="button"
            variant="ghost"
            className="border border-gray-300"
            onClick={onClose}
            disabled={approve.isPending}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit}
            disabled={approve.isPending}
          >
            {approve.isPending ? "در حال ثبت..." : "ثبت تایید"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
