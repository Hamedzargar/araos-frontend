"use client";

// features/production-batches/components/batch-detail-drawer.tsx
import { useState } from "react";
import { ChevronUp, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { cn } from "@/lib/utils";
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
  const receiptReady = batch?.warehouse_receipt_ready === true;
  const [expanded, setExpanded] = useState(false);
  const [approvals, setApprovals] = useState<
    Record<number, { accepted: string; missing: string; damaged: string }>
  >({});

  const approvalFor = (itemId: number, required: number) =>
    approvals[itemId] ?? {
      accepted: String(required),
      missing: "0",
      damaged: "0",
    };

  const updateApproval = (
    itemId: number,
    required: number,
    patch: Partial<{ accepted: string; missing: string; damaged: string }>
  ) =>
    setApprovals((prev) => ({
      ...prev,
      [itemId]: { ...approvalFor(itemId, required), ...patch },
    }));

  const handleApprove = () => {
    if (!batch || !receiptReady) return;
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
        onError: () => toast.error("ثبت ناموفق بود"),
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
          <span className="text-base font-bold text-gray-900">
            {batch?.bundle?.name ?? "جزئیات بچ تولید"}
          </span>
        </div>
      }
      footer={
        batch?.status === "waiting_for_warehouse_receipt" ? (
          <Button
            variant="default"
            onClick={handleApprove}
            disabled={approve.isPending || !batch || !receiptReady}
            title={
              !receiptReady
                ? "اقلام هنوز در انبار رزرو/دریافت نشده‌اند"
                : undefined
            }
          >
            {approve.isPending ? "در حال ثبت..." : "تایید اقلام BOM"}
          </Button>
        ) : batch?.status === "started" ? (
          <Button variant="outline" onClick={onSplit}>
            تقسیم بچ
          </Button>
        ) : undefined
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
                      <div className="grid grid-cols-3 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500">
                            تاییدشده
                          </span>
                          <Input
                            type="number"
                            dir="ltr"
                            disabled={!receiptReady}
                            value={approval.accepted}
                            onChange={(e) =>
                              updateApproval(item.id, item.required_quantity, {
                                accepted: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500">
                            کسری
                          </span>
                          <Input
                            type="number"
                            dir="ltr"
                            disabled={!receiptReady}
                            value={approval.missing}
                            onChange={(e) =>
                              updateApproval(item.id, item.required_quantity, {
                                missing: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500">
                            آسیب‌دیده
                          </span>
                          <Input
                            type="number"
                            dir="ltr"
                            disabled={!receiptReady}
                            value={approval.damaged}
                            onChange={(e) =>
                              updateApproval(item.id, item.required_quantity, {
                                damaged: e.target.value,
                              })
                            }
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Collapsible>

          <Collapsible title="بریف تصویری محصول">
            <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-sm font-bold text-gray-400">
              {batch.brief?.image ? (
                <MediaImage
                  src={batch.brief.image}
                  alt="بریف تصویری محصول"
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              ) : (
                "تصویر بریف محصول"
              )}
            </div>
          </Collapsible>

          <Collapsible title="توضیحات">
            {batch.brief?.description ? (
              <>
                <p
                  className={cn(
                    "text-justify text-[11px] leading-relaxed text-gray-700",
                    !expanded && "line-clamp-3"
                  )}
                >
                  {batch.brief.description}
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
