"use client";

// features/design-projects/components/final-brief-part-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import {
  useDesignProject,
  useTakeDesignFinalBrief,
  useUpdateDesignFinalBrief,
} from "../hooks/use-design-projects";
import { DesignPartLayout } from "./design-part-layout";
import { DesignAssignmentControl } from "./design-assignment-control";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

const MAX_FILES = 5;

/** `final_brief` part — frozen brief + new execution files + notes. */
export function FinalBriefPartPage({ id }: { id: number }) {
  const router = useRouter();
  const { data: project, isLoading } = useDesignProject(id);
  const updateFinalBrief = useUpdateDesignFinalBrief();
  const takeBrief = useTakeDesignFinalBrief();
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
  const briefPart = project.parts.find((part) => part.key === "final_brief");
  const briefApproved =
    brief?.approved === true ||
    Boolean(brief?.approved_at) ||
    briefPart?.done === true;
  const briefLocked =
    Boolean(briefPart?.done) ||
    briefPart?.status === "design_approved" ||
    briefPart?.status === "supplier_approved";
  const isAssignedToMe = brief?.is_assigned_to_me === true;
  const assignedToOther =
    (brief?.assigned_admin_id != null || brief?.assigned_admin != null) &&
    !isAssignedToMe;
  const canTake =
    brief?.can_take_task === true &&
    !isAssignedToMe &&
    !assignedToOther &&
    !briefPart?.done;
  const canEditBrief =
    brief?.can_edit !== false && isAssignedToMe && !assignedToOther;
  const gallery = brief?.snapshots?.brief_gallery ?? [];
  const briefDescription = brief?.snapshots?.brief_description;

  const handleTake = async () => {
    try {
      await takeBrief.mutateAsync(id);
      toast.success("وظیفه به شما اختصاص یافت");
    } catch {
      toast.error("انجام وظیفه ناموفق بود");
    }
  };

  const handleApprove = async () => {
    if (!canEditBrief || assignedToOther) return;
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
      router.push(`/dashboard/design/${id}`);
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout
      project={project}
      partKey="final_brief"
      statusLabel={briefApproved ? undefined : "در انتظار بازبینی"}
    >
      <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-right text-sm font-bold text-gray-900">
            بریف محصول
          </h3>
          <DesignAssignmentControl
            projectId={id}
            target="final_brief"
            assignedAdminId={brief?.assigned_admin_id}
            assignedAdmin={brief?.assigned_admin}
            isAssignedToMe={brief?.is_assigned_to_me}
            canChangeAdmin={brief?.can_change_admin && !briefPart?.done}
          />
        </div>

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

            {gallery.length === 0 && !briefDescription && (
              <p className="text-xs text-gray-500">
                فایل یا توضیحی در پرونده محصول ثبت نشده است.
              </p>
            )}
          </div>
        </div>

        {!canEditBrief ? (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-gray-500">
              {canTake
                ? "برای ویرایش، ابتدا وظیفه را بردارید."
                : brief?.assigned_admin
                  ? `این وظیفه به ${brief.assigned_admin.full_name} اختصاص یافته است.`
                  : "شما مجاز به ویرایش این بخش نیستید."}
            </p>
            {canTake && (
              <div>
                <Button
                  variant="default"
                  onClick={handleTake}
                  disabled={takeBrief.isPending}
                >
                  {takeBrief.isPending ? "در حال ثبت..." : "انجام می‌دهم"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <FormField
              label="فایل‌های بریف اجرای جدید"
              htmlFor="design-brief-gallery"
            >
              <div className="grid grid-cols-4 gap-2">
                <MediaUploader
                  mode="multiple"
                  accept="image/*"
                  maxItems={MAX_FILES}
                  value={files}
                  onSuccess={(data) =>
                    setFiles((prev) =>
                      [...prev, ...(Array.isArray(data) ? data : [data])].slice(
                        0,
                        MAX_FILES
                      )
                    )
                  }
                  onRemove={(mediaId) =>
                    setFiles((prev) =>
                      prev.filter((item) => item.id !== mediaId)
                    )
                  }
                />
              </div>
            </FormField>

            <FormField label="توضیحات تکمیلی بریف" htmlFor="design-brief-notes">
              <Textarea
                id="design-brief-notes"
                rows={6}
                placeholder="جزئیات بریف، نیازمندی‌ها و توضیحات تکمیلی..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </FormField>

            <div>
              <Button
                variant="default"
                onClick={handleApprove}
                disabled={updateFinalBrief.isPending || briefLocked}
              >
                {updateFinalBrief.isPending
                  ? "در حال ارسال..."
                  : "تایید بریف و ارسال"}
              </Button>
            </div>
          </>
        )}
      </div>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
