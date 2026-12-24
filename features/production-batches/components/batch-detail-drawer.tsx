"use client";

// features/production-batches/components/batch-detail-drawer.tsx
import { useState } from "react";
import { ChevronUp, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { ApprovalQuantities } from "@/components/ui/approval-quantities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { MediaImage } from "@/components/ui/media-image";
import { getApiFieldErrors } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import {
  canManageProductionOperations,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  createApprovalState,
  type ApprovalState,
} from "@/lib/approval-quantities";
import {
  useApproveBatchItems,
  useProductionBatch,
} from "../hooks/use-production-batches";

function Collapsible({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between border-b border-gray-200 bg-gray-50/50 p-3"
      >
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        <ChevronUp
          className={cn(
            "h-4 w-4 text-gray-500 transition-transform",
            !open && "rotate-180"
          )}
        />
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

/** Batch detail drawer — BOM items + visual brief + description (§14b). */
export function BatchDetailDrawer({
  batchId,
  onClose,
  onSplit,
}: {
  batchId: number | null;
  onClose: () => void;
  onSplit?: () => void;
}) {
  const { data: batch, isLoading } = useProductionBatch(batchId ?? 0);
  const approve = useApproveBatchItems();
  const { data: permissions } = usePermissions();
  const canManage = canManageProductionOperations(permissions);
  const receiptReady = batch?.warehouse_receipt_ready === true;
  // BOM items cannot be approved until the design team has uploaded/approved
  // the product brief. Orders with no brief row are not blocked.
  const briefPending =
    Boolean(batch?.brief) &&
    !(batch?.brief?.approved_at || batch?.brief?.approved === true);
  const [expanded, setExpanded] = useState(false);
  const [approvals, setApprovals] = useState<Record<number, ApprovalState>>({});

  const approvalFor = (itemId: number, required: number): ApprovalState =>
    approvals[itemId] ?? createApprovalState(required);

  const handleApprove = () => {
    if (!batch || !receiptReady || briefPending) return;
    approve.mutate(
      {
        id: batch.id,
        payload: {
          items: (batch.items ?? []).map((item) => {
            const approval = approvalFor(item.id, item.required_quantity);
            return {
              product_id: item.product_id,
              accepted_quantity: Number(approval.accepted) || 0,
              missing_quantity: Number(approval.missing) || 0,
              damaged_quantity: Number(approval.damaged) || 0,
            };
          }),
        },
      },
      {
        onSuccess: () => {
          toast.success("اقلام BOM تایید شد");
          onClose();
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          toast.error(fieldErrors.brief ?? "ثبت ناموفق بود");
        },
      }
    );
  };

  return (
    <Drawer
      open={batchId != null}
      onClose={onClose}
      size="lg"
      title={
        <div className="flex items-center gap-3">
          <Badge tone="gray">{batch?.status_label ?? "—"}</Badge>
          {batch?.is_delayed && <Badge tone="red">تاخیر</Badge>}
          <span className="text-base font-bold text-gray-900">
            {batch?.bundle?.name ?? "جزئیات بچ تولید"}
          </span>
        </div>
      }
      footer={
        <div className="flex items-center gap-2">
          {canManage && batch?.status === "waiting_for_warehouse_receipt" ? (
            <Button
              variant="default"
              onClick={handleApprove}
              disabled={
                approve.isPending || !batch || !receiptReady || briefPending
              }
              title={
                briefPending
                  ? "بریف محصول در انتظار بارگذاری توسط واحد طراحی است"
                  : !receiptReady
                    ? "اقلام هنوز در انبار رزرو/دریافت نشده‌اند"
                    : undefined
              }
            >
              {approve.isPending ? "در حال ثبت..." : "تایید اقلام BOM"}
            </Button>
          ) : canManage && batch?.status === "started" ? (
            <Button variant="outline" onClick={onSplit}>
              تقسیم بچ
            </Button>
          ) : null}
        </div>
      }
    >
      {isLoading || !batch ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {batch.status === "waiting_for_warehouse_receipt" &&
            !receiptReady && (
              <Alert tone="warning" title="در انتظار موجودی انبار">
                اقلام این بچ هنوز به‌طور کامل در انبار رزرو نشده‌اند. تا زمان
                دریافت یا رزرو موجودی، تایید اقلام BOM ممکن نیست.
              </Alert>
            )}

          {batch.status === "waiting_for_warehouse_receipt" &&
            briefPending && (
              <Alert tone="warning" title="در انتظار بریف طراحی">
                بریف محصول در انتظار بارگذاری توسط واحد طراحی است.
              </Alert>
            )}

          <Collapsible title="لیست اقلام BOM">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(batch.items ?? []).map((item) => {
                const approval = approvalFor(item.id, item.required_quantity);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-100 text-[9px] text-gray-500">
                        <span>عکس</span>
                        <span>محصول</span>
                      </div>
                      <div className="flex flex-col gap-1 text-right">
                        <span className="text-xs font-bold text-gray-900">
                          {item.product?.name ?? `#${item.product_id}`}
                        </span>
                        {item.per_product_quantity != null && (
                          <span className="text-[10px] text-gray-600">
                            تعداد در محصول: {item.per_product_quantity}
                          </span>
                        )}
                        <span className="text-[10px] text-gray-600">
                          مقدار مورد نیاز: {item.required_quantity}
                        </span>
                        {item.reserved_quantity != null && (
                          <span className="text-[10px] text-gray-600">
                            رزروشده: {item.reserved_quantity}
                          </span>
                        )}
                        {item.shortage_quantity != null &&
                          item.shortage_quantity > 0 && (
                            <span className="text-[10px] text-red-600">
                              کسری: {item.shortage_quantity}
                            </span>
                          )}
                        {item.is_ready === false && (
                          <span className="text-[10px] text-amber-600">
                            در انتظار موجودی
                          </span>
                        )}
                      </div>
                    </div>

                    {batch.status === "waiting_for_warehouse_receipt" && (
                      <ApprovalQuantities
                        total={item.required_quantity}
                        value={approval}
                        onChange={(next) =>
                          setApprovals((prev) => ({
                            ...prev,
                            [item.id]: next,
                          }))
                        }
                        disabled={!receiptReady || !canManage}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </Collapsible>

          <Collapsible title="بریف تصویری محصول">
            {(() => {
              const gallery = batch.brief?.gallery ?? [];
              const images =
                gallery.length > 0
                  ? gallery.map((item) => item.url)
                  : batch.brief?.image
                    ? [batch.brief.image]
                    : [];
              if (images.length === 0) {
                return (
                  <div className="flex h-40 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-400">
                    تصویر بریف محصول
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {images.map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-square overflow-hidden rounded-lg bg-gray-100"
                    >
                      <MediaImage
                        src={src}
                        alt="بریف تصویری محصول"
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              );
            })()}
          </Collapsible>

          <Collapsible title="توضیحات بریف">
            {batch.brief?.notes || batch.brief?.description ? (
              <>
                <p
                  className={cn(
                    "text-justify text-[11px] leading-relaxed text-gray-700",
                    !expanded && "line-clamp-3"
                  )}
                >
                  {batch.brief.notes ?? batch.brief.description}
                </p>
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  className="mt-2 flex items-center gap-1 text-[11px] text-gray-500 transition-colors hover:text-gray-800"
                >
                  {expanded ? "بستن" : "مشاهده بیشتر"}
                  <ChevronUp
                    className={cn(
                      "h-3 w-3 transition-transform",
                      !expanded && "rotate-180"
                    )}
                  />
                </button>
              </>
            ) : (
              <p className="text-[11px] text-gray-400">
                توضیحی ثبت نشده است.
              </p>
            )}
          </Collapsible>
        </div>
      )}
    </Drawer>
  );
}
