"use client";

// features/design-projects/components/custom-print-part-page.tsx
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { SectionCard } from "@/components/ui/section-card";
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
  formatBoxDimensions,
  isDesignRowAssignedToOther,
  isDesignRowDisabled,
} from "../lib/part-status";
import { DesignPartLayout } from "./design-part-layout";
import { DesignAssignmentControl } from "./design-assignment-control";
import { PartRowsUploader } from "./part-rows-uploader";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `custom_print` part — box specs + reference files + new execution files. */
export function CustomPrintPartPage({ id }: { id: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const itemId = Number(searchParams.get("item")) || null;
  const { data: project, isLoading } = useDesignProject(id);
  const approvePart = useApproveDesignPart();
  const updateItem = useUpdateDesignItem();
  const takeItem = useTakeDesignItem();
  const rejectionReasonMap = useDesignRejectionReasonMap();
  const [uploads, setUploads] = useState<Record<string, MediaItem | null>>({});
  const [preview, setPreview] = useState<PreviewFile | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!project) return null;

  const allRows = (project.items ?? []).filter(
    (item) => item.part_key === "custom_print"
  );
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
        await updateItem.mutateAsync({
          projectId: id,
          itemId: row.id,
          payload: { approved: true, ...buildFilePayload(row, uploads) },
        });
        toast.success("دیزاین اختصاصی تایید شد");
        router.push(`/dashboard/design/${id}`);
        return;
      }

      await Promise.all(
        rows.map((row) => {
          const payload = buildFilePayload(row, uploads);
          if (Object.keys(payload).length === 0) return Promise.resolve();
          return updateItem.mutateAsync({
            projectId: id,
            itemId: row.id,
            payload,
          });
        })
      );
      await approvePart.mutateAsync({ projectId: id, part: "custom_print" });
      toast.success("دیزاین اختصاصی تایید شد");
      router.push(`/dashboard/design/${id}`);
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="custom_print">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        <div className="text-right">
          <h3 className="mb-1 text-sm font-bold text-gray-900">فایل‌های طراحی</h3>
          <p className="mb-4 text-[11px] text-gray-500">
            نسخه قبلی را بررسی کنید و سپس فایل اجرایی جدید را بارگذاری کنید.
          </p>
        </div>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(key, item) =>
            setUploads((prev) => ({ ...prev, [key]: item }))
          }
          onPreview={setPreview}
          rejectionReasonMap={rejectionReasonMap}
          accept="application/pdf,image/*"
          dropzoneTitle="فایل اجرایی جدید را بارگذاری کنید."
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
            if (row.part_key !== "custom_print") return null;
            const specs = row.snapshots?.custom_print;
            return (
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
                      {formatBoxDimensions(
                        specs?.box_dimensions ?? row.box_dimensions
                      )}
                    </span>
                  }
                />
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
              {pending ? "در حال تایید..." : "تایید دیزاین اختصاصی"}
            </Button>
          )}
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
