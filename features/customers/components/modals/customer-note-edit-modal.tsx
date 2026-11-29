"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import type { CustomerNote } from "../../types";

interface CustomerNoteEditModalProps {
  onClose: () => void;
  note: CustomerNote;
  onSave: (body: string) => void;
  isPending?: boolean;
}

export function CustomerNoteEditModal({
  onClose,
  note,
  onSave,
  isPending = false,
}: CustomerNoteEditModalProps) {
  const [body, setBody] = useState(note.body);

  return (
    <Modal open onClose={onClose} title="ویرایش یادداشت">
      <div className="space-y-4">
        <Textarea
          rows={4}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="متن یادداشت..."
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="border border-gray-300"
            onClick={onClose}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!body.trim() || isPending}
            onClick={() => onSave(body.trim())}
          >
            {isPending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
