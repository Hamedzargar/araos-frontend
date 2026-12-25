"use client";

// features/design-projects/components/branding-part-page.tsx
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  useDesignRejectionReasonMap,
  useTakeDesignItem,
  useUpdateDesignItem,
} from "../hooks/use-design-projects";
import { buildFilePayload } from "../lib/file-payload";
import {
  canTakeDesignRow,
  designRowNeedsAction,
  isDesignRowAssignedToOther,
  isDesignRowDisabled,
} from "../lib/part-status";
import type { DesignProjectItemValues } from "../schemas/design-project.schema";
import { DesignPartLayout } from "./design-part-layout";
import { DesignAssignmentControl } from "./design-assignment-control";
import { PartRowsUploader } from "./part-rows-uploader";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `branding` part — branding specs + reference mockup + new output + notes. */
export function BrandingPartPage({ id }: { id: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const itemId = Number(searchParams.get("item")) || null;
  const { data: project, isLoading } = useDesignProject(id);
  const approvePart = useApproveDesignPart();
  const updateItem = useUpdateDesignItem();
  const takeItem = useTakeDesignItem();
  const rejectionReasonMap = useDesignRejectionReasonMap();
  const [uploads, setUploads] = useState<Record<string, MediaItem | null>>({});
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

  const allRows = (project.items ?? []).filter((item) => item.is_branding);
  const rows =
    itemId != null ? allRows.filter((row) => row.id === itemId) : allRows;
  const pending =
    approvePart.isPending || updateItem.isPending || takeItem.isPending;
  const actionableRows = rows.filter(designRowNeedsAction);
  const hasAssignedToOther = actionableRows.some(isDesignRowAssignedToOther);
  const canTakeAny = actionableRows.some(canTakeDesignRow);
  const allAssignedToMe =
    actionableRows.length > 0 &&
    actionableRows.every((row) => row.is_assigned_to_me === true);
  const rowsDisabled =
    rows.length === 0 ||
    actionableRows.length === 0 ||
    rows.every(isDesignRowDisabled) ||
    rows.some((row) => row.can_edit === false) ||
    hasAssignedToOther ||
    !allAssignedToMe;

  const handleTake = async () => {
    try {
      if (itemId != null) {
        const row = rows[0];
        if (!row) return;
        await takeItem.mutateAsync({ projectId: id, itemId: row.id });
        toast.success("وظیفه به شما اختصاص یافت");
        return;
      }

      const takeableRows = actionableRows.filter(canTakeDesignRow);
      await Promise.all(
        takeableRows.map((row) =>
          takeItem.mutateAsync({ projectId: id, itemId: row.id })
        )
      );
      toast.success("وظیفه به شما اختصاص یافت");
    } catch {
      toast.error("انجام وظیفه ناموفق بود");
    }
  };

  const handleApprove = async () => {
    if (!allAssignedToMe || hasAssignedToOther) return;
    try {
      if (itemId != null) {
        const row = rows[0];
        if (!row) return;
        const payload: DesignProjectItemValues = {
          approved: true,
          ...buildFilePayload(row, uploads),
        };
        const note = notes[row.id];
        if (note) payload.notes = note;
        await updateItem.mutateAsync({
          projectId: id,
          itemId: row.id,
          payload,
        });
        toast.success("خروجی برندینگ تایید شد");
        router.push(`/dashboard/design/${id}`);
        return;
      }

      await Promise.all(
        rows.map((row) => {
          const payload: DesignProjectItemValues = {
            ...buildFilePayload(row, uploads),
          };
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
      router.push(`/dashboard/design/${id}`);
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="branding">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        <h3 className="mb-4 text-right text-sm font-bold text-gray-900">
          برندینگ محصول
        </h3>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(key, item) =>
            setUploads((prev) => ({ ...prev, [key]: item }))
          }
          onPreview={setPreview}
          rejectionReasonMap={rejectionReasonMap}
          accept="image/*"
          dropzoneTitle="فایل نهایی را بارگذاری کنید."
          renderRowHeaderExtra={(row) => (
            <DesignAssignmentControl
              projectId={id}
              target="item"
              itemId={row.id}
              assignedAdminId={row.assigned_admin_id}
              assignedAdmin={row.assigned_admin}
              isAssignedToMe={row.is_assigned_to_me}
              canChangeAdmin={row.can_change_admin && designRowNeedsAction(row)}
            />
          )}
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
                    disabled={row.can_edit === false || row.can_act === false}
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

        <div className="mt-4 flex justify-end">
          {canTakeAny && !hasAssignedToOther ? (
            <Button
              variant="default"
              onClick={handleTake}
              disabled={pending}
            >
              {pending ? "در حال ثبت..." : "انجام می‌دهم"}
            </Button>
          ) : (
            <Button
              variant="default"
              onClick={handleApprove}
              disabled={pending || rowsDisabled}
            >
              {pending ? "در حال تایید..." : "تایید خروجی برندینگ"}
            </Button>
          )}
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
