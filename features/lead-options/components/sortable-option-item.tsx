"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import type { LeadOption } from "../types";

interface SortableOptionItemProps {
  option: LeadOption;
  canManage?: boolean;
  toggling?: boolean;
  onToggleActive: (option: LeadOption, checked: boolean) => void;
  onEdit: (option: LeadOption) => void;
  onDelete: (option: LeadOption) => void;
}

/** Draggable option row — order maps to `sort_order` (top = first). */
export function SortableOptionItem({
  option,
  canManage = true,
  toggling = false,
  onToggleActive,
  onEdit,
  onDelete,
}: SortableOptionItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: option.id });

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
            {option.label}
          </span>
          <span className="font-mono text-xs text-gray-400" dir="ltr">
            {option.key}
          </span>
          {option.score != null && (
            <Badge tone="blue">امتیاز {option.score}</Badge>
          )}
          <Badge tone={option.is_active ? "green" : "gray"}>
            {option.is_active ? "فعال" : "غیرفعال"}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Toggle
          checked={option.is_active}
          disabled={!canManage || toggling}
          onChange={(checked) => onToggleActive(option, checked)}
          label={option.is_active ? "فعال" : "غیرفعال"}
        />
        {canManage && (
          <div className="flex items-center gap-1">
            <ActionIcon
              icon={Pencil}
              label="ویرایش"
              tone="blue"
              onClick={() => onEdit(option)}
            />
            <ActionIcon
              icon={Trash2}
              label="حذف"
              tone="red"
              onClick={() => onDelete(option)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
