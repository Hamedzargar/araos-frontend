"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PERSIAN_WEEKDAYS, type ShowroomRule } from "../types";

interface SortableRuleItemProps {
  rule: ShowroomRule;
  canManage?: boolean;
  onEdit: (rule: ShowroomRule) => void;
  onDelete: (id: number) => void;
}

/** Draggable rule row - order maps to `priority` (top = highest). */
export function SortableRuleItem({
  rule,
  canManage = true,
  onEdit,
  onDelete,
}: SortableRuleItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4",
        isDragging && "relative z-10 opacity-80 shadow-lg"
      )}
    >
      <button
        type="button"
        disabled={!canManage}
        className="mt-0.5 cursor-grab touch-none rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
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
            {rule.title ?? "بدون عنوان"}
          </span>
          <Badge tone="blue">{rule.behavior}</Badge>
          {rule.is_active === false && <Badge tone="gray">غیرفعال</Badge>}
          <Badge tone="gray">اولویت {rule.priority ?? 0}</Badge>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {rule.start_date}
          {rule.end_date ? ` تا ${rule.end_date}` : ""}
          {rule.weekday != null ? ` · ${PERSIAN_WEEKDAYS[rule.weekday]}` : ""}
          {rule.start_time ? ` · ${rule.start_time}–${rule.end_time ?? ""}` : ""}
        </p>
      </div>

      {canManage && (
        <div className="flex items-center gap-1">
          <ActionIcon
            icon={Pencil}
            label="ویرایش"
            tone="blue"
            onClick={() => onEdit(rule)}
          />
          <ActionIcon
            icon={Trash2}
            label="حذف"
            tone="red"
            onClick={() => onDelete(rule.id)}
          />
        </div>
      )}
    </div>
  );
}
