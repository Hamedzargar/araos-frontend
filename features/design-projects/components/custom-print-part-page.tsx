"use client";

// features/design-projects/components/custom-print-part-page.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import type { MediaItem } from "@/features/media/types";
import {
  useApproveDesignPart,
  useDesignProject,
  useUpdateDesignItem,
} from "../hooks/use-design-projects";
import { DesignPartLayout } from "./design-part-layout";
import { PartRowsUploader } from "./part-rows-uploader";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `custom_print` part — box specs + reference files + new execution files. */
export function CustomPrintPartPage({ id }: { id: number }) {
  const { data: project, isLoading } = useDesignProject(id);
  const approvePart = useApproveDesignPart();
  const updateItem = useUpdateDesignItem();
  const [uploads, setUploads] = useState<Record<number, MediaItem | null>>({});
  const [preview, setPreview] = useState<PreviewFile | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  const rows = (project.items ?? []).filter((item) => item.is_custom_print);
  const pending = approvePart.isPending || updateItem.isPending;

  const handleApprove = async () => {
    try {
      await Promise.all(
        rows
          .filter((row) => uploads[row.id])
          .map((row) =>
            updateItem.mutateAsync({
              projectId: id,
              itemId: row.id,
              payload: { media_ids: [uploads[row.id]!.id] },
            })
          )
      );
      await approvePart.mutateAsync({ projectId: id, part: "custom_print" });
      toast.success("دیزاین اختصاصی تایید شد");
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="custom_print">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        <div className="text-right">
          <h3 className="mb-1 text-sm font-bold text-gray-900">فایل‌های طراحی</h3>
          <p className="text-[11px] text-gray-500">
            نسخه قبلی را بررسی کنید و سپس فایل اجرایی جدید را بارگذاری کنید.
          </p>
        </div>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(rowId, item) =>
            setUploads((prev) => ({ ...prev, [rowId]: item }))
          }
          accept="application/pdf,image/*"
          dropzoneTitle="فایل اجرایی جدید را بارگذاری کنید."
          renderRowContent={(row) => {
            const specs = row.snapshots?.custom_print;
            const files = row.snapshots?.files ?? [];
            return (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <InfoTile
                    label="نوع آیتم"
                    value={
                      row.item_type_label ?? specs?.item_type ?? row.item_type
                    }
                  />
                  <InfoTile
                    label="جنس"
                    value={specs?.box_material ?? row.box_material}
                  />
                  <InfoTile
                    label="ابعاد جعبه"
                    value={
                      <span dir="ltr">
                        {specs?.box_dimensions ?? row.box_dimensions}
                      </span>
                    }
                  />
                </div>
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-2"
                  >
                    <span className="text-[11px] text-gray-600">
                      {file.title ?? file.file_name}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreview(file)}
                    >
                      مشاهده
                    </Button>
                  </div>
                ))}
              </div>
            );
          }}
        />

        <div>
          <Button variant="default" onClick={handleApprove} disabled={pending}>
            {pending ? "در حال تایید..." : "تایید دیزاین اختصاصی"}
          </Button>
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
