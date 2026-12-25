"use client";

// features/design-projects/components/file-preview-modal.tsx
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";

export interface PreviewFile {
  id: number;
  url: string;
  file_name?: string | null;
  title?: string | null;
}

/** Read-only preview of a reference/design file (image + download). */
export function FilePreviewModal({
  file,
  onClose,
}: {
  file: PreviewFile | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={file != null}
      onClose={onClose}
      title="پیش‌نمایش فایل مرجع"
      size="lg"
    >
      <div className="flex flex-col gap-4">
        {/* sady: نسبت تصویر 1:1 (مربع) */}
        <div className="relative mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
          {file?.url ? (
            <MediaImage
              src={file.url}
              alt={file.title ?? file.file_name ?? ""}
              fill
              sizes="640px"
              className="object-contain"
            />
          ) : (
            <span className="text-sm text-gray-400">تصویر فایل</span>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            بستن
          </Button>
          {file?.url && (
            <a href={file.url} target="_blank" rel="noreferrer" download>
              <Button variant="default">دانلود</Button>
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
