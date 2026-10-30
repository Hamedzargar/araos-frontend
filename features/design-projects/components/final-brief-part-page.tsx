"use client";

// features/design-projects/components/final-brief-part-page.tsx
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import {
  useDesignProject,
  useUpdateDesignFinalBrief,
} from "../hooks/use-design-projects";
import { DesignPartLayout } from "./design-part-layout";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `final_brief` part — frozen brief + new execution files + notes. */
export function FinalBriefPartPage({ id }: { id: number }) {
  const { data: project, isLoading } = useDesignProject(id);
  const updateFinalBrief = useUpdateDesignFinalBrief();
  const [files, setFiles] = useState<MediaItem[]>([]);
  const [notes, setNotes] = useState("");
  const [preview, setPreview] = useState<PreviewFile | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  const brief = project.final_brief;
  const gallery = brief?.snapshots?.brief_gallery ?? [];
  const briefDescription = brief?.snapshots?.brief_description;

  const handleApprove = async () => {
    try {
      await updateFinalBrief.mutateAsync({
        projectId: id,
        payload: {
          notes: notes || undefined,
          approved: true,
          media_ids: files.map((item) => item.id),
        },
      });
      toast.success("بریف اجرایی تایید و ارسال شد");
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="final_brief">
      <SectionCard contentClassName="flex flex-col gap-6 p-6">
        <h3 className="text-right text-sm font-bold text-gray-900">
          بریف محصول
        </h3>

        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
          <h4 className="text-right text-xs font-bold text-gray-800">
            فایل‌های ثبت‌شده در پرونده محصول
          </h4>
          <div className="flex flex-col gap-3">
            {gallery.length > 0 && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 p-3">
                <span className="text-xs font-bold text-gray-800">
                  آلبوم تصاویر
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPreview({
                      id: gallery[0].id,
                      url: gallery[0].url,
                      title: "آلبوم تصاویر",
                    })
                  }
                >
                  مشاهده
                </Button>
              </div>
            )}
            {briefDescription && (
              <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3">
                <span className="text-xs font-bold text-gray-800">
                  توضیحات تکمیلی محصول
                </span>
                <p className="mt-1 text-[11px] text-gray-600">
                  {briefDescription}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-right text-xs font-bold text-gray-800">
            فایل‌های بریف اجرای جدید
          </h4>
          <MediaUploader
            mode="multiple"
            accept="image/*"
            variant="dropzone"
            dropzoneTitle="فایل‌های بریف جدید را بارگذاری کنید"
            hint="فرمت‌های مجاز: JPG, PNG | حداکثر ۵ تصویر"
            value={files}
            onSuccess={(data) =>
              setFiles((prev) => [
                ...prev,
                ...(Array.isArray(data) ? data : [data]),
              ])
            }
            onRemove={(mediaId) =>
              setFiles((prev) => prev.filter((item) => item.id !== mediaId))
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="text-right text-xs font-bold text-gray-800">توضیحات</h4>
          <Textarea
            rows={5}
            placeholder="توضیحات تکمیلی"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div>
          <Button
            variant="default"
            onClick={handleApprove}
            disabled={updateFinalBrief.isPending}
          >
            {updateFinalBrief.isPending ? "در حال ارسال..." : "تایید بریف و ارسال"}
          </Button>
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
