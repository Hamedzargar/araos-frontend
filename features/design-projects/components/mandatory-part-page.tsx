"use client";

// features/design-projects/components/mandatory-part-page.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

/** `mandatory` part — mandatory items, cloud files and substituted rows. */
export function MandatoryPartPage({ id }: { id: number }) {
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

  const rows = (project.items ?? []).filter(
    (item) =>
      item.check_mode === "mandatory" ||
      item.is_cloud ||
      item.design_control_status !== "unchanged"
  );
  const flagged = (project.items ?? []).filter(
    (item) => item.design_control_status !== "unchanged"
  );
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
      await approvePart.mutateAsync({ projectId: id, part: "mandatory" });
      toast.success("فایل اصلاحی تایید شد");
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="mandatory">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        {flagged.length > 0 && (
          <Alert tone="warning">
            <p>یک کالای جایگزین‌شده وجود دارد.</p>
            {flagged.map(
              (item) =>
                item.substitution_reason && (
                  <p key={item.id}>{item.substitution_reason}</p>
                )
            )}
          </Alert>
        )}

        <h3 className="text-right text-sm font-bold text-gray-900">
          فایل نهایی اصلاح‌شده را بارگذاری کنید.
        </h3>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(rowId, item) =>
            setUploads((prev) => ({ ...prev, [rowId]: item }))
          }
          accept="application/pdf"
          maxSizeMb={50}
          hint="فقط PDF؛ حداکثر ۵۰ مگابایت"
          renderRowContent={(row) => {
            const files = row.snapshots?.files ?? [];
            if (files.length === 0) return null;
            return (
              <div className="flex flex-col gap-2">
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
            {pending ? "در حال تایید..." : "تایید فایل اصلاحی"}
          </Button>
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
