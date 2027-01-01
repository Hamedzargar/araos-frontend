"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLeadRejectionReasons } from "@/features/leads/hooks/use-leads";

interface SendToColdModalProps {
  open: boolean;
  onClose: () => void;
  description?: string;
  isLoading?: boolean;
  title?: string;
  reasonsContext?: string;
  submitLabel?: string;
  onSubmit: (payload: {
    rejection_reason_id: number;
    rejection_notes?: string;
  }) => void;
}

export function SendToColdModal({
  open,
  onClose,
  description,
  isLoading = false,
  title = "لغو و ارسال به استخر سرد",
  reasonsContext = "lead",
  submitLabel = "تایید",
  onSubmit,
}: SendToColdModalProps) {
  const { data: reasons } = useLeadRejectionReasons(reasonsContext);
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setReasonId(null);
      setNotes("");
    }
  }

  const options = (reasons ?? []).map((r) => ({
    value: r.id,
    label: r.title,
  }));
  const selected = options.find((o) => o.value === reasonId) ?? null;

  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      <div className="space-y-4">
        <FormField label="دلیل *">
          <Select
            instanceId="send-to-cold-reason"
            options={options}
            value={selected}
            onChange={(opt) => setReasonId(opt ? Number(opt.value) : null)}
            placeholder="انتخاب دلیل..."
            noOptionsMessage="دلیلی یافت نشد"
          />
        </FormField>
        <FormField label="توضیحات *">
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="توضیحات را وارد کنید..."
          />
        </FormField>
        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button
            variant="primary"
            disabled={!reasonId || !notes.trim() || isLoading}
            onClick={() =>
              reasonId &&
              onSubmit({
                rejection_reason_id: reasonId,
                rejection_notes: notes.trim() || undefined,
              })
            }
          >
            {isLoading ? "در حال ثبت..." : submitLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
