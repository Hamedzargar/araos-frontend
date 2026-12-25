"use client";

// features/design-projects/components/mandatory-part-page.tsx
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  isDesignRowAssignedToOther,
  isDesignRowDisabled,
} from "../lib/part-status";
import { DesignPartLayout } from "./design-part-layout";
import { DesignAssignmentControl } from "./design-assignment-control";
import { PartRowsUploader } from "./part-rows-uploader";
import { FilePreviewModal, type PreviewFile } from "./file-preview-modal";

/** `mandatory` part — mandatory items, cloud files and substituted rows. */
export function MandatoryPartPage({ id }: { id: number }) {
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
    (item) =>
      !item.is_branding &&
      !item.is_custom_print &&
      (item.is_cloud ||
        item.check_mode === "mandatory" ||
        item.design_control_status !== "unchanged" ||
        item.design_review_needed)
  );
  const rows =
    itemId != null ? allRows.filter((row) => row.id === itemId) : allRows;
  const substitutedRows = (project.items ?? []).filter(
    (item) => item.design_control_status === "substituted"
  );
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
        toast.success("فایل اصلاحی تایید شد");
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
      await approvePart.mutateAsync({ projectId: id, part: "needs_file" });
      toast.success("فایل اصلاحی تایید شد");
      router.push(`/dashboard/design/${id}`);
    } catch {
      toast.error("تایید ناموفق بود");
    }
  };

  return (
    <DesignPartLayout project={project} partKey="needs_file">
      <SectionCard contentClassName="flex flex-col gap-5 p-6">
        {substitutedRows.length > 0 && (
          <Alert tone="warning" className="mb-4">
            {substitutedRows.map((item) => {
              const from =
                item.bom_product?.name ??
                item.product?.name ??
                `#${item.product_id}`;
              const to =
                item.substituted_product?.name ??
                item.product?.name ??
                `#${item.product_id}`;
              return (
                <p key={item.id}>
                  کالای {from} با کالای {to} جایگزین شد
                </p>
              );
            })}
          </Alert>
        )}

        <h3 className="mb-4 text-right text-sm font-bold text-gray-900">
          فایل نهایی اصلاح‌شده را بارگذاری کنید.
        </h3>

        <PartRowsUploader
          rows={rows}
          uploads={uploads}
          onChange={(key, item) =>
            setUploads((prev) => ({ ...prev, [key]: item }))
          }
          onPreview={setPreview}
          rejectionReasonMap={rejectionReasonMap}
          accept="application/pdf"
          maxSizeMb={50}
          hint="فقط PDF؛ حداکثر ۵۰ مگابایت"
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
              {pending ? "در حال تایید..." : "تایید فایل اصلاحی"}
            </Button>
          )}
        </div>
      </SectionCard>

      <FilePreviewModal file={preview} onClose={() => setPreview(null)} />
    </DesignPartLayout>
  );
}
