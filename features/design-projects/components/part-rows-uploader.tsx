"use client";

// features/design-projects/components/part-rows-uploader.tsx
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/features/media/types";
import {
  DESIGN_CONTROL_TONE,
  designRowNeedsAction,
  isDesignRowAssignedToOther,
  isDesignRowDisabled,
} from "../lib/part-status";
import type { DesignComponentFile, DesignProjectItem } from "../types";

/**
 * Per-row upload list for a row-part (`needs_file` / `custom_print` / `branding`).
 *
 * When a row has product files (`snapshots.files[]`), one upload slot is rendered
 * per existing file, labelled with that file's title — the uploaded file is the
 * replacement of that exact file. Rows without product files keep a single slot.
 * Each row uploads its own files (`PUT .../items/{item}` targets one row).
 */
export function PartRowsUploader({
  rows,
  uploads,
  onChange,
  onPreview,
  rejectionReasonMap,
  accept = "application/pdf",
  maxSizeMb,
  dropzoneTitle = "فایل جدید را بارگذاری کنید.",
  hint,
  renderRowContent,
  renderRowHeaderExtra,
}: {
  rows: DesignProjectItem[];
  /** Keyed by `${rowId}:${snapshotFileId}` (`0` for a row without files). */
  uploads: Record<string, MediaItem | null>;
  onChange: (key: string, item: MediaItem | null) => void;
  onPreview?: (file: DesignComponentFile) => void;
  /** `rejection_reason_id` → title, for the supplier-rejection alert. */
  rejectionReasonMap?: Map<number, string>;
  accept?: string;
  maxSizeMb?: number;
  dropzoneTitle?: string;
  hint?: string;
  /** Extra per-row content (specs, mockup, notes, …). */
  renderRowContent?: (row: DesignProjectItem) => React.ReactNode;
  /** Extra per-row header content (assignment controls, …). */
  renderRowHeaderExtra?: (row: DesignProjectItem) => React.ReactNode;
}) {
  if (rows.length === 0) {
    return <p className="text-xs text-gray-400">موردی برای این بخش وجود ندارد.</p>;
  }

  const renderReadOnlyFiles = (row: DesignProjectItem) => {
    const designFiles = row.files ?? [];
    const snapshotFiles = row.snapshots?.files ?? [];
    if (designFiles.length === 0 && snapshotFiles.length === 0) return null;

    return (
      <div className="flex flex-col gap-2">
        {designFiles.map((file) => (
          <div
            key={`design-${file.id}`}
            className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 p-2"
          >
            <span className="text-[11px] font-bold text-gray-700">
              {file.title ?? file.file_name ?? "فایل طراحی"}
            </span>
            {onPreview && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPreview(file)}
              >
                مشاهده
              </Button>
            )}
          </div>
        ))}
        {snapshotFiles.map((file) => (
          <div
            key={`snapshot-${file.id}`}
            className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 p-2"
          >
            <span className="text-[11px] text-gray-600">
              {file.title ?? file.file_name ?? "فایل محصول"}
            </span>
            {onPreview && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPreview(file)}
              >
                مشاهده
              </Button>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {rows.map((row) => {
        const waitingForSupply =
          row.first_touch === "supply" && !row.design_review_needed;
        const done =
          !row.design_review_needed &&
          (Boolean(row.approved_at) || row.supplier_design_approved === true);
        const disabled = isDesignRowDisabled(row);
        const canEdit = row.can_edit !== false;
        const canWork =
          canEdit &&
          row.is_assigned_to_me === true &&
          !isDesignRowAssignedToOther(row);
        const canAct = row.can_act !== false;
        const files = row.snapshots?.files ?? [];
        const slots: Array<DesignComponentFile | null> =
          files.length > 0 ? files : [null];

        return (
          <div
            key={row.id}
            className={cn(
              "flex flex-col gap-3 rounded-xl border border-gray-200 p-4",
              disabled && "opacity-60"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-gray-900">
                {row.product?.name ?? `#${row.product_id}`}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {renderRowHeaderExtra?.(row)}
                {row.part_status === "supplier_rejected" ? (
                  <Badge tone="red">رد شده</Badge>
                ) : designRowNeedsAction(row) ? (
                  <Badge tone="amber">نیازمند اقدام</Badge>
                ) : null}
                <Badge tone={DESIGN_CONTROL_TONE[row.design_control_status]}>
                  {row.design_control_status_label ?? row.design_control_status}
                </Badge>
              </div>
            </div>

            {renderRowContent?.(row)}

            {row.supplier_design_approved === false && (
              <Alert tone="danger" title="فایل رد شده توسط تامین">
                {row.rejection_reason_id != null &&
                  rejectionReasonMap?.get(row.rejection_reason_id) && (
                    <p>
                      دلیل:{" "}
                      {rejectionReasonMap.get(row.rejection_reason_id)}
                    </p>
                  )}
                {row.rejection_notes && <p>{row.rejection_notes}</p>}
                {!row.rejection_notes &&
                  (row.rejection_reason_id == null ||
                    !rejectionReasonMap?.get(row.rejection_reason_id)) && (
                    <p>فایل جدید را بارگذاری کنید.</p>
                  )}
              </Alert>
            )}

            {done ? (
              <>
                <p className="text-xs text-green-600">
                  نیازی به اقدام دیزاین نیست
                </p>
                {!canWork && renderReadOnlyFiles(row)}
              </>
            ) : waitingForSupply ? (
              <>
                <p className="text-xs text-gray-500">
                  در انتظار بررسی فایل توسط تامین‌کننده.
                </p>
                {!canWork && renderReadOnlyFiles(row)}
              </>
            ) : !canAct ? (
              <>
                <p className="text-xs text-gray-500">
                  امکان اقدام روی این ردیف وجود ندارد.
                </p>
                {renderReadOnlyFiles(row)}
              </>
            ) : !canWork ? (
              <>
                <p className="text-xs text-gray-500">
                  {row.can_take_task && designRowNeedsAction(row)
                    ? "برای ویرایش، ابتدا وظیفه را بردارید."
                    : row.assigned_admin
                      ? `این وظیفه به ${row.assigned_admin.full_name} اختصاص یافته است.`
                      : "شما مجاز به ویرایش این ردیف نیستید."}
                </p>
                {renderReadOnlyFiles(row)}
              </>
            ) : (
              <div className="flex flex-col gap-3">
                {slots.map((file) => {
                  const key = `${row.id}:${file?.id ?? 0}`;
                  const existingFile = file
                    ? row.files?.find(
                        (f) => f.snapshot_file_id === file.id
                      )
                    : undefined;
                  const existing: MediaItem | null = existingFile
                    ? {
                        id: existingFile.id,
                        url: existingFile.url,
                        file_name: existingFile.file_name ?? undefined,
                      }
                    : null;
                  const value = key in uploads ? uploads[key] : existing;

                  return (
                    <div
                      key={key}
                      className="flex flex-col gap-2 rounded-lg border border-gray-100 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-gray-700">
                          {file
                            ? file.title ?? file.file_name ?? "فایل محصول"
                            : "فایل جدید"}
                        </span>
                        {file && onPreview && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPreview(file)}
                          >
                            مشاهده
                          </Button>
                        )}
                      </div>
                      <MediaUploader
                        mode="single"
                        accept={accept}
                        maxSizeMb={maxSizeMb}
                        variant="dropzone"
                        dropzoneTitle={dropzoneTitle}
                        hint={hint}
                        value={value}
                        onSuccess={(data) =>
                          onChange(
                            key,
                            Array.isArray(data) ? (data[0] ?? null) : data
                          )
                        }
                        onRemove={() => onChange(key, null)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
