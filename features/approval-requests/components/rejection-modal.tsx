"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { RejectionReasonOption } from "../types/approval-request.types";

interface RejectionModalProps {
  open: boolean;
  onClose: () => void;
  reasons: RejectionReasonOption[];
  onSubmit: (reasonId: number, notes: string) => void;
  isLoading?: boolean;
  /** Override the default "رد کردن تامین‌کننده" title (e.g. "رد کردن تامین‌کننده‌ها"). */
  title?: string;
}

export function RejectionModal({
  open,
  onClose,
  reasons,
  onSubmit,
  isLoading = false,
  title = "رد کردن تامین‌کننده",
}: RejectionModalProps) {
  const [reasonId, setReasonId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [prevOpen, setPrevOpen] = useState(open);

  // Reset the form each time the modal opens (render-time adjustment).
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setReasonId(null);
      setNotes("");
    }
  }

  const options = reasons.map((r) => ({ value: r.id, label: r.title }));
  const selected = options.find((o) => o.value === reasonId) ?? null;

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <FormField label="دلیل رد شدن *" htmlFor="rejection-reason">
          <Select
            instanceId="rejection-reason"
            options={options}
            value={selected}
            onChange={(opt) => setReasonId(opt ? Number(opt.value) : null)}
            placeholder="انتخاب کنید..."
            noOptionsMessage="دلیلی یافت نشد"
          />
        </FormField>

        <FormField label="توضیحات تکمیلی" htmlFor="rejection-notes">
          <Textarea
            id="rejection-notes"
            rows={4}
            placeholder="توضیح دهید چرا این موارد رد شده‌اند..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <Button
            variant="ghost"
            className="border border-zinc-900 bg-white text-zinc-900"
            onClick={onClose}
          >
            انصراف
          </Button>
          <Button
            variant="default"
            disabled={!reasonId || isLoading}
            onClick={() => reasonId && onSubmit(reasonId, notes.trim())}
          >
            {isLoading ? "در حال ثبت..." : "تایید"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}