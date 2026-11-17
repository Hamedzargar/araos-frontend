// features/production-batches/components/split-batch-modal.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useProductionSlots } from "@/features/production-slots/hooks/use-production-slots";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useProductionBatch,
  useSplitBatch,
} from "../hooks/use-production-batches";

interface SplitBatchModalProps {
  batchId: number | null;
  onClose: () => void;
}

export function SplitBatchModal({ batchId, onClose }: SplitBatchModalProps) {
  const { data: batch, isLoading } = useProductionBatch(batchId ?? 0);
  const [doneQuantity, setDoneQuantity] = useState("");
  const [slotId, setSlotId] = useState<number | null>(null);
  const { data: slotsData, isLoading: slotsLoading } = useProductionSlots({
    status: "open",
    per_page: 100,
  });
  const splitBatch = useSplitBatch();

  const slots = slotsData?.data ?? [];
  const effectiveDoneQuantity =
    doneQuantity === "" ? String(batch?.quantity ?? "") : doneQuantity;
  const done = Number(effectiveDoneQuantity);
  const valid =
    batch != null &&
    Number.isFinite(done) &&
    done > 0 &&
    done < batch.quantity &&
    slotId != null;

  const handleSubmit = () => {
    if (!batch || !valid || slotId == null) return;
    splitBatch.mutate(
      {
        id: batch.id,
        payload: { done_quantity: done, production_slot_id: slotId },
      },
      {
        onSuccess: () => {
          toast.success("بچ تولید تقسیم شد.");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "تقسیم بچ ناموفق بود.")),
      }
    );
  };

  return (
    <Modal
      open={batchId != null}
      onClose={onClose}
      title="تقسیم بچ تولید"
      description={
        batch
          ? `تعداد کل بچ: ${batch.quantity} — مقدار انجام‌شده را وارد کنید.`
          : undefined
      }
    >
      {isLoading || !batch ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <FormField label="تعداد انجام‌شده *">
            <Input
              type="number"
              dir="ltr"
              min={1}
              max={batch.quantity - 1}
              value={effectiveDoneQuantity}
              onChange={(event) => setDoneQuantity(event.target.value)}
            />
          </FormField>

          <FormField label="شیفت جدید *">
            <Select
              instanceId="split-batch-slot"
              placeholder={
                slotsLoading ? "در حال دریافت شیفت‌ها..." : "انتخاب شیفت..."
              }
              options={slots.map((slot) => ({
                value: slot.id,
                label: `${slot.date} — ${slot.shift_label}`,
              }))}
              value={
                slots
                  .map((slot) => ({
                    value: slot.id,
                    label: `${slot.date} — ${slot.shift_label}`,
                  }))
                  .find((option) => option.value === slotId) ?? null
              }
              onChange={(option) =>
                setSlotId(option ? Number(option.value) : null)
              }
            />
          </FormField>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <Button variant="ghost" onClick={onClose}>
              انصراف
            </Button>
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={!valid || splitBatch.isPending}
            >
              {splitBatch.isPending ? "در حال تقسیم..." : "تقسیم بچ"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
