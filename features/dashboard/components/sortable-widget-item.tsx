"use client";

// features/dashboard/components/sortable-widget-item.tsx
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getWidgetLabel } from "../lib/widget-config";
import { getAutoSpanClass } from "../lib/widget-registry";
import type {
  DashboardWidgetCatalogItem,
  DashboardLayoutItem,
} from "../types";
import { WidgetIcon } from "./widget-icon";

const TYPE_LABELS: Record<string, string> = {
  metric: "شاخص",
  chart: "نمودار",
  table: "فهرست",
  list: "فهرست",
};

interface SortableWidgetItemProps {
  item: DashboardLayoutItem;
  catalogItem?: DashboardWidgetCatalogItem;
  /** False when the role currently lacks the widget's required permission. */
  permitted: boolean;
  canEdit: boolean;
  onRemove: (key: string) => void;
}

export function SortableWidgetItem({
  item,
  catalogItem,
  permitted,
  canEdit,
  onRemove,
}: SortableWidgetItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.key, disabled: !canEdit });

  const label = getWidgetLabel(item.key, catalogItem?.label);
  const autoSpan = getAutoSpanClass(item.key, catalogItem?.type);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(autoSpan, isDragging && "relative z-10 opacity-80")}
    >
      <div
        className={cn(
          "flex h-full flex-col gap-2 rounded-xl border bg-white p-3",
          isDragging ? "border-main-300 shadow-lg" : "border-gray-200",
          !permitted && "border-amber-300 bg-amber-50"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              disabled={!canEdit}
              className="cursor-grab touch-none rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="جابجایی"
              title="جابجایی"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-main-50 text-main-600">
              <WidgetIcon widgetKey={item.key} className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-medium text-gray-900">
              {label}
            </span>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => onRemove(item.key)}
              className="rounded-md p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
              aria-label="حذف ویجت"
              title="حذف"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {catalogItem && (
            <Badge tone="blue">
              {TYPE_LABELS[catalogItem.type] ?? catalogItem.type}
            </Badge>
          )}
          {!permitted && <Badge tone="amber">نقش دسترسی ندارد</Badge>}
        </div>
      </div>
    </div>
  );
}