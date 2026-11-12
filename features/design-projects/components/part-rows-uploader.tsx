"use client";

// features/design-projects/components/part-rows-uploader.tsx
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/features/media/types";
import { DESIGN_CONTROL_TONE } from "../lib/part-status";
import type { DesignProjectItem } from "../types";

/**
 * Per-row upload list for a row-part (`needs_file` / `custom_print` / `branding`).
 * Each row uploads its own file — `PUT .../items/{item}` targets one row
 * (design-operation.md §4 "Upload per row").
 */
export function PartRowsUploader({
  rows,
  uploads,
  onChange,
  accept = "application/pdf",
  maxSizeMb,
  dropzoneTitle = "فایل جدید را بارگذاری کنید.",
  hint,
  renderRowContent,
}: {
  rows: DesignProjectItem[];
  uploads: Record<number, MediaItem | null>;
  onChange: (rowId: number, item: MediaItem | null) => void;
  accept?: string;
  maxSizeMb?: number;
  dropzoneTitle?: string;
  hint?: string;
  /** Extra per-row content (reference files, notes, …). */
  renderRowContent?: (row: DesignProjectItem) => React.ReactNode;
}) {
  if (rows.length === 0) {
    return <p className="text-xs text-gray-400">موردی برای این بخش وجود ندارد.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {rows.map((row) => {
        const waitingForSupply =
          row.first_touch === "supply" && !row.design_review_needed;
        const done =
          !row.design_review_needed &&
          (Boolean(row.approved_at) || row.supplier_design_approved === true);
        const disabled = waitingForSupply || done;

        return (
          <div
            key={row.id}
            className={cn(
              "flex flex-col gap-3 rounded-xl border border-gray-200 p-4",
              disabled && "opacity-60"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-gray-900">
                {row.product?.name ?? `#${row.product_id}`}
              </span>
              <div className="flex items-center gap-2">
                {row.first_touch && (
                  <Badge tone={row.first_touch === "design" ? "blue" : "amber"}>
                    {row.first_touch === "design"
                      ? "منتظر اقدام دیزاین"
                      : "منتظر اقدام تامین"}
                  </Badge>
                )}
                <Badge tone={DESIGN_CONTROL_TONE[row.design_control_status]}>
                  {row.design_control_status_label ?? row.design_control_status}
                </Badge>
              </div>
            </div>

            {renderRowContent?.(row)}

            {row.design_review_needed && (
              <Alert tone="danger" title="فایل رد شده توسط تامین">
                فایل این کالا توسط تامین رد شده است؛ فایل جدید را بارگذاری کنید.
              </Alert>
            )}

            {done ? (
              <p className="text-xs text-green-600">
                نیازی به اقدام دیزاین نیست
              </p>
            ) : waitingForSupply ? (
              <p className="text-xs text-gray-500">
                در انتظار بررسی فایل توسط تامین‌کننده.
              </p>
            ) : (
              <MediaUploader
                mode="single"
                accept={accept}
                maxSizeMb={maxSizeMb}
                variant="dropzone"
                dropzoneTitle={dropzoneTitle}
                hint={hint}
                value={uploads[row.id] ?? null}
                onSuccess={(data) =>
                  onChange(
                    row.id,
                    Array.isArray(data) ? (data[0] ?? null) : data
                  )
                }
                onRemove={() => onChange(row.id, null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
