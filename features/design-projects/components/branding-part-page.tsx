"use client";

// features/design-projects/components/branding-part-page.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import type { MediaItem } from "@/features/media/types";
import {
  useApproveDesignPart,
  useDesignProject,
  useUpdateDesignItem,
} from "../hooks/use-design-projects";
import { DesignPartLayout } from "./design-part-layout";
import { PartRowsUploader } from "./part-rows-uploader";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `branding` part — branding specs + reference mockup + new output + notes. */
export function BrandingPartPage({ id }: { id: number }) {
  const { data: project, isLoading } = useDesignProject(id);
  const approvePart = useApproveDesignPart();
  const updateItem = useUpdateDesignItem();
  const [uploads, setUploads] = useState<Record<number, MediaItem | null>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [preview, setPreview] = useState<PreviewFile | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  const rows = (project.items ?? []).filter((item) => item.is_branding);
  const pending = approvePart.isPending || updateItem.isPending;

  const handleApprove = async () => {
    try {
      await Promise.all(
        rows.map((row) => {
          const payload: {
            media_ids?: number[];
            notes?: string;
          } = {};
          const file = uploads[row.id];
          if (file) payload.media_ids = [file.id];
          const note = notes[row.id];
          if (note) payload.notes = note;
          if (Object.keys(payload).length === 0) return Promise.resolve();
          return updateItem.mutateAsync({
            projectId: id,
            itemId: row.id,
            payload,
          });
        })
      );
      await approvePart.mutateAsync({ projectId: id, part: "branding" });
      toast.success("خروجی برندینگ تایید شد");
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="branding">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        <h3 className="text-right text-sm font-bold text-gray-900">
          برندینگ محصول
        </h3>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(rowId, item) =>
            setUploads((prev) => ({ ...prev, [rowId]: item }))
          }
          accept="image/*"
          dropzoneTitle="فایل نهایی را بارگذاری کنید."
          renderRowContent={(row) => {
            const branding = row.snapshots?.branding;
            return (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <InfoTile
                    label="ابعاد"
                    value={
                      <span dir="ltr">
                        {row.width != null && row.height != null
                          ? `${row.width} * ${row.height}`
                          : undefined}
                      </span>
                    }
                  />
                </div>

                {branding?.mockup_url && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-2">
                    <span className="text-[11px] text-gray-600">
                      تصویر موکاپ
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPreview({
                          id: 0,
                          url: branding.mockup_url as string,
                          title: "تصویر موکاپ",
                        })
                      }
                    >
                      مشاهده
                    </Button>
                  </div>
                )}

                {branding?.description && (
                  <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-2">
                    <span className="text-[11px] font-bold text-gray-700">
                      توضیحات تکمیلی محصول
                    </span>
                    <p className="mt-0.5 text-[11px] text-gray-600">
                      {branding.description}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-gray-500">توضیحات</span>
                  <Textarea
                    rows={3}
                    placeholder="توضیحات تکمیلی"
                    value={notes[row.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [row.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            );
          }}
        />

        <div>
          <Button variant="default" onClick={handleApprove} disabled={pending}>
            {pending ? "در حال تایید..." : "تایید خروجی برندینگ"}
          </Button>
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
