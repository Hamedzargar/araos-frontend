"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import type { RejectionReason } from "../types";

interface SortableRejectionReasonItemProps {
  reason: RejectionReason;
  canManage?: boolean;
  toggling?: boolean;
  onToggleActive: (reason: RejectionReason, checked: boolean) => void;
  onEdit: (reason: RejectionReason) => void;
  onDelete: (reason: RejectionReason) => void;
}

/** Draggable reason row — order maps to `sort_order` (top = first). */
export function SortableRejectionReasonItem({
  reason,
  canManage = true,
  toggling = false,
  onToggleActive,
  onEdit,
  onDelete,
}: SortableRejectionReasonItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: reason.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3",
        isDragging && "relative z-10 opacity-80 shadow-lg"
      )}
    >
      <button
        type="button"
        disabled={!canManage}
        className="cursor-grab touch-none rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="جابجایی"
        title="جابجایی"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            {reason.title}
          </span>
          <Badge tone="gray">ترتیب {reason.sort_order}</Badge>
          <Badge tone={reason.is_active ? "green" : "gray"}>
            {reason.is_active ? "فعال" : "غیرفعال"}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Toggle
          checked={reason.is_active}
          disabled={!canManage || toggling}
          onChange={(checked) => onToggleActive(reason, checked)}
          label={reason.is_active ? "فعال" : "غیرفعال"}
        />
        {canManage && (
          <div className="flex items-center gap-1">
            <ActionIcon
              icon={Pencil}
              label="ویرایش"
              tone="blue"
              onClick={() => onEdit(reason)}
            />
            <ActionIcon
              icon={Trash2}
              label="حذف"
              tone="red"
              onClick={() => onDelete(reason)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
