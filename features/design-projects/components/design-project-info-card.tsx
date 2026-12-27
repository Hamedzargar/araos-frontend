"use client";

// features/design-projects/components/design-project-info-card.tsx
import { useState } from "react";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoTile } from "@/components/ui/info-tile";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
// sady: نمایش جزییات کامل محصول (همان دیتای /dashboard/bundles/{id}) داخل مودال
import { BundleDetailContent } from "@/features/bundles/components/bundle-detail";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import { designRowNeedsAction } from "../lib/part-status";
import type { DesignProjectDetail, DesignProjectStatus } from "../types";

// sady: رنگ و برچسب Badge وضعیت پروژه طراحی
const PROJECT_STATUS_TONE: Record<
  DesignProjectStatus,
  "amber" | "blue" | "green"
> = {
  pending: "amber",
  in_progress: "blue",
  completed: "green",
};

/** Product/order summary card shared by the project detail and its part views. */
export function DesignProjectInfoCard({
  project,
}: {
  project: DesignProjectDetail;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  // sady: دیتای کامل محصول فقط وقتی مودال باز است از /admin/bundles/{id} خوانده می‌شود
  const { data: bundleDetail, isLoading: isDetailLoading } = useBundle(
    detailsOpen && project.bundle_id ? project.bundle_id : 0
  );

  const briefPart = project.parts.find((part) => part.key === "final_brief");
  const hasBrief = Boolean(project.final_brief) || Boolean(briefPart);
  const briefDone =
    Boolean(project.final_brief?.approved_at) || Boolean(briefPart?.done);
  // The brief counts as one item in the design progress.
  const total = project.progress.total + (hasBrief ? 1 : 0);
  // Progress is driven by remaining actions (rows that still need design work),
  // not by the design-approved count — a supplier-approved row is already done.
  const remainingActions =
    (project.items ?? []).filter(designRowNeedsAction).length +
    (hasBrief && !briefDone ? 1 : 0);
  const done = Math.max(0, total - remainingActions);
  const percent = total > 0 ? (done / total) * 100 : 0;

  // sady: به‌جای «در حال انجام» برچسب «تایید شد» نمایش داده می‌شود
  const statusText =
    project.status === "completed"
      ? "تکمیل شده"
      : project.status === "in_progress"
        ? "تایید شد"
        : project.status_label;

  return (
    <>
      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6">
        {/* sady: عکس و نام محصول کنار هم در سمت راست؛ وضعیت و دکمه جزییات در سمت چپ */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-gray-400">
              {project.image ? (
                <div className="relative h-full w-full">
                  <MediaImage
                    src={project.image}
                    alt={project.product_name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <ImageIcon className="h-6 w-6" />
              )}
            </div>
            <div className="flex flex-col gap-1.5 text-right">
              <h1 className="text-lg font-bold text-gray-900">
                {project.product_name}
              </h1>
              {project.description && (
                <p className="text-xs text-gray-500">{project.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              tone={
                project.status === "in_progress"
                  ? "green"
                  : PROJECT_STATUS_TONE[project.status] ?? "amber"
              }
            >
              {statusText}
            </Badge>
            {project.bundle_id ? (
              <Button
                type="button"
                variant="ghost"
                className="border border-zinc-900 bg-white text-zinc-900"
                onClick={() => setDetailsOpen(true)}
              >
                جزییات بیشتر
              </Button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <InfoTile
            label="نوع محصول"
            value={<span dir="ltr">{project.product_type?.toUpperCase()}</span>}
          />
          <InfoTile label="مشتری" value={project.customer_name} />
          <InfoTile label="تعداد سفارش" value={`${project.order_quantity} عدد`} />
          <InfoTile
            label="تعداد اجزای BOM"
            value={`${project.bom_item_count} قلم`}
          />
          <InfoTile label="تاریخ تحویل" value={project.delivery_date} />
        </div>

        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-800">پیشرفت طراحی</span>
            <span className="text-gray-500">
              {done} از {total} مرحله
            </span>
          </div>
          <Progress value={percent} tone="blue" />
        </div>
      </div>

      {/* sady: مودال جزییات محصول با همان محتوای صفحه /dashboard/bundles/{id} */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="جزییات محصول"
        size="full"
      >
        {isDetailLoading || !bundleDetail ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-main-500" />
          </div>
        ) : (
          <BundleDetailContent bundle={bundleDetail} />
        )}
      </Modal>
    </>
  );
}
