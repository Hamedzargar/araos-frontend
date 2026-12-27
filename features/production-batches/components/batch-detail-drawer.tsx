"use client";

// features/production-batches/components/batch-detail-drawer.tsx
import { useState } from "react";
import { ChevronUp, Image as ImageIcon, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import {
  canManageProductionOperations,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useProductionBatch } from "../hooks/use-production-batches";
import type { ProductionBatch } from "../types";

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

/** sady: مودال جزییات بچ — BOM + بریف تصویری + توضیحات بریف (جای دراور سمت راست) */
export function BatchDetailDrawer({
  batchId,
  onClose,
  onSplit,
  onApproveRequest,
}: {
  batchId: number | null;
  onClose: () => void;
  onSplit?: () => void;
  // sady: درخواست باز کردن مودال بررسی و تایید اقلام BOM
  onApproveRequest?: (batch: ProductionBatch) => void;
}) {
  const { data: batch, isLoading } = useProductionBatch(batchId ?? 0);
  const { data: permissions } = usePermissions();
  const canManage = canManageProductionOperations(permissions);
  const receiptReady = batch?.warehouse_receipt_ready === true;
  // BOM items cannot be approved until the design team has uploaded/approved
  // the product brief. Orders with no brief row are not blocked.
  const briefPending =
    Boolean(batch?.brief) &&
    !(batch?.brief?.approved_at || batch?.brief?.approved === true);
  const [expanded, setExpanded] = useState(false);

  return (
    <Modal
      open={batchId != null}
      onClose={onClose}
      title={batch?.bundle?.name ?? "جزئیات بچ تولید"}
      description={batch?.status_label}
      size="lg"
    >
      {isLoading || !batch ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {(batch.is_delayed || batch.is_extra) && (
            <div className="flex items-center gap-2">
              {batch.is_delayed && <Badge tone="red">تاخیر</Badge>}
              {batch.is_extra && <Badge tone="blue">تولید اضافه</Badge>}
            </div>
          )}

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
            {/* sady: هر محصول در باکس مستقل و زیر هم */}
            <div className="flex flex-col gap-3">
              {(batch.items ?? []).map((item) => {
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 text-gray-400">
                        {item.product?.featured_image ? (
                          <MediaImage
                            src={item.product.featured_image}
                            alt={item.product.name ?? "محصول"}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
                        <span className="text-sm font-bold text-gray-900">
                          {item.product?.name ?? `#${item.product_id}`}
                        </span>
                        {item.product?.sku && (
                          <span className="text-[10px] text-gray-400" dir="ltr">
                            {item.product.sku}
                          </span>
                        )}
                        {/* sady: فونت مقادیر دو پوینت بزرگ‌تر شد */}
                        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] font-medium text-gray-600">
                          {item.per_product_quantity != null && (
                            <span>
                              تعداد در محصول: {item.per_product_quantity}
                            </span>
                          )}
                          <span>مقدار مورد نیاز: {item.required_quantity}</span>
                          {item.reserved_quantity != null && (
                            <span>رزروشده: {item.reserved_quantity}</span>
                          )}
                          {item.shortage_quantity != null &&
                            item.shortage_quantity > 0 && (
                              <span className="text-red-600">
                                کسری: {item.shortage_quantity}
                              </span>
                            )}
                          {item.is_ready === false && (
                            <span className="text-amber-600">
                              در انتظار موجودی
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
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

          {/* sady: دکمه‌های عملیات داخل مودال جزییات */}
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            {canManage && batch.status === "waiting_for_warehouse_receipt" ? (
              <Button
                variant="default"
                onClick={() => {
                  onClose();
                  onApproveRequest?.(batch);
                }}
                disabled={!receiptReady || briefPending}
                title={
                  briefPending
                    ? "بریف محصول در انتظار بارگذاری توسط واحد طراحی است"
                    : !receiptReady
                      ? "اقلام هنوز در انبار رزرو/دریافت نشده‌اند"
                      : undefined
                }
              >
                تایید اقلام BOM
              </Button>
            ) : canManage && batch.status === "started" ? (
              <Button
                variant="outline"
                onClick={() => {
                  onClose();
                  onSplit?.();
                }}
              >
                تقسیم بچ
              </Button>
            ) : null}
          </div>
        </div>
      )}
    </Modal>
  );
}
