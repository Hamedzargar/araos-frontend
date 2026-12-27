"use client";

// features/production-batches/components/production-batches-page.tsx
import { useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import {
  canManageProductionOperations,
  canViewProductionMonitoring,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useDataTableParams } from "@/features/data-table";
import {
  useBatchBarcodes,
  useProductionBatchStats,
  useProductionBatches,
  useStartBatch,
} from "../hooks/use-production-batches";
import { BatchDetailDrawer } from "./batch-detail-drawer";
import { BatchApproveModal } from "./batch-approve-modal";
import { SplitBatchModal } from "./split-batch-modal";
import type {
  ProductionBatch,
  ProductionBatchQueryParams,
  ProductionBatchStats,
  ProductionBatchStatus,
} from "../types";

/** Reads the Persian message from a blob (PDF endpoint) error response. */
async function barcodesErrorMessage(error: unknown): Promise<string> {
  const fallback = "چاپ برچسب در این وضعیت ممکن نیست";
  if (isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text) as {
        message?: string;
        error?: { message?: string };
      };
      return parsed.error?.message ?? parsed.message ?? fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

const STATUS_TONE: Record<
  ProductionBatchStatus,
  "gray" | "blue" | "green" | "red" | "amber"
> = {
  waiting_for_warehouse_receipt: "amber",
  waiting_for_production_line: "gray",
  waiting_for_start: "gray",
  started: "blue",
  paused: "amber",
  completed: "green",
  stopped: "red",
  cancelled: "gray",
};

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "oldest", label: "قدیمی‌ترین" },
];

// sady: کارت‌های وضعیت رنگی صفحه لیست تحویل اقلام BOM
type BatchFilterKey =
  | "all"
  | "waiting_for_stock"
  | "warehouse_ready"
  | ProductionBatchStatus;

type BatchCardTone =
  | "blue"
  | "amber"
  | "green"
  | "gray"
  | "red";

const BATCH_FILTER_CARDS: Array<{
  key: BatchFilterKey;
  label: string;
  tone?: BatchCardTone;
  statKey: keyof ProductionBatchStats;
}> = [
  { key: "all", label: "کل", tone: "blue", statKey: "total" },
  {
    key: "waiting_for_stock",
    label: "در انتظار موجودی انبار",
    tone: "amber",
    statKey: "waiting_for_stock",
  },
  {
    key: "warehouse_ready",
    label: "آماده تایید اقلام",
    tone: "green",
    statKey: "warehouse_ready",
  },
  {
    key: "waiting_for_production_line",
    label: "در انتظار خط تولید",
    tone: "gray",
    statKey: "waiting_for_production_line",
  },
  {
    key: "waiting_for_start",
    label: "در انتظار شروع",
    tone: "amber",
    statKey: "waiting_for_start",
  },
  { key: "started", label: "در حال تولید", tone: "blue", statKey: "started" },
  { key: "paused", label: "متوقف موقت", tone: "amber", statKey: "paused" },
  { key: "completed", label: "تکمیل شده", tone: "green", statKey: "completed" },
  { key: "stopped", label: "متوقف شده", tone: "red", statKey: "stopped" },
  { key: "cancelled", label: "لغو شده", tone: "red", statKey: "cancelled" },
];

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex flex-col gap-1 text-right">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-bold text-gray-800">{value ?? "—"}</span>
    </div>
  );
}

/** Status-dependent card actions (production batch lifecycle). */
function BatchActions({
  batch,
  onOpen,
  onApprove,
  onBarcodes,
  onAssignLine,
  onStart,
  onOpenMonitor,
  onOpenOperations,
  barcodesPending,
  canManage,
  canViewMonitoring,
}: {
  batch: ProductionBatch;
  onOpen: () => void;
  // sady: باز کردن مستقیم مودال بررسی و تایید اقلام BOM از روی کارت
  onApprove: () => void;
  onBarcodes: () => void;
  onAssignLine: () => void;
  onStart: () => void;
  onOpenMonitor: () => void;
  onOpenOperations: () => void;
  barcodesPending: boolean;
  canManage: boolean;
  canViewMonitoring: boolean;
}) {
  const printLabel = (
    <Button
      variant="outline"
      size="sm"
      className="flex-1 md:flex-none"
      onClick={onBarcodes}
      disabled={barcodesPending}
    >
      {barcodesPending ? "در حال آماده‌سازی..." : "چاپ برچسب QC"}
    </Button>
  );

  switch (batch.status) {
    case "waiting_for_warehouse_receipt":
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 md:flex-none"
            onClick={onOpen}
          >
            جزییات
          </Button>
          {canManage && batch.warehouse_receipt_ready && (
            <Button
              variant="default"
              size="sm"
              className="flex-1 md:flex-none"
              onClick={onApprove}
            >
              تایید اقلام BOM
            </Button>
          )}
        </>
      );
    case "waiting_for_production_line":
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 md:flex-none"
            onClick={onOpen}
          >
            جزییات
          </Button>
          {canManage && (
            <Button
              variant="default"
              size="sm"
              className="flex-1 md:flex-none"
              onClick={onAssignLine}
            >
              تخصیص خط تولید
            </Button>
          )}
        </>
      );
    case "waiting_for_start":
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 md:flex-none"
            onClick={onOpen}
          >
            جزییات محصول
          </Button>
          {canManage && (
            <Button
              variant="default"
              size="sm"
              className="flex-1 md:flex-none"
              onClick={onStart}
            >
              شروع کار
            </Button>
          )}
          {printLabel}
        </>
      );
    case "started":
      return (
        <>
          {canViewMonitoring && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 md:flex-none"
              onClick={onOpenMonitor}
            >
              باز کردن مانیتور
            </Button>
          )}
          {canManage && (
            <Button
              variant="default"
              size="sm"
              className="flex-1 md:flex-none"
              onClick={onOpenOperations}
            >
              مرکز عملیات تولید
            </Button>
          )}
          {printLabel}
        </>
      );
    case "completed":
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 md:flex-none"
            onClick={onOpen}
          >
            جزییات محصول
          </Button>
          {printLabel}
        </>
      );
    default:
      return (
        <Button
          variant="outline"
          size="sm"
          className="flex-1 md:flex-none"
          onClick={onOpen}
        >
          جزییات
        </Button>
      );
  }
}

function BatchCard({
  batch,
  onOpen,
  onApprove,
  onBarcodes,
  onAssignLine,
  onStart,
  onOpenMonitor,
  onOpenOperations,
  barcodesPending,
  canManage,
  canViewMonitoring,
}: {
  batch: ProductionBatch;
  onOpen: () => void;
  onApprove: () => void;
  onBarcodes: () => void;
  onAssignLine: () => void;
  onStart: () => void;
  onOpenMonitor: () => void;
  onOpenOperations: () => void;
  barcodesPending: boolean;
  canManage: boolean;
  canViewMonitoring: boolean;
}) {
  const projectDay = batch.slot
    ? [batch.slot.weekday_label, batch.slot.date].filter(Boolean).join(" - ")
    : null;
  const line =
    batch.production_line_label ??
    (batch.production_line ? `لاین ${batch.production_line}` : null);

  const image = batch.brief?.image ?? batch.bundle?.featured_image;
  const imageLabel = batch.brief?.image ? "تصویر بریف محصول" : "عکس محصول";

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white md:flex-row">
      {/* sady: نسبت تصویر 1:1 (مربع) */}
      <div className="relative flex aspect-square w-full shrink-0 items-center justify-center bg-[#f1f3f5] p-6 md:w-64">
        {image ? (
          <MediaImage
            src={image}
            alt={batch.bundle?.name ?? ""}
            fill
            sizes="256px"
            className="object-cover"
          />
        ) : (
          <span className="text-sm text-gray-500">{imageLabel}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="text-right">
            <h2 className="mb-1 text-base font-bold text-gray-900">
              {batch.bundle?.name ?? `محصول #${batch.invoice_item_id}`}
            </h2>
            <div className="flex items-center justify-end gap-2 text-xs text-gray-500">
              <span>
                {batch.customer?.legal_name ?? "—"} - شماره فاکتور:{" "}
                <span dir="ltr">{batch.invoice_number ?? "—"}</span>
              </span>
              {batch.production_number != null && (
                <>
                  <span className="text-gray-300">|</span>
                  <span>شماره تولید: {batch.production_number}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {batch.is_delayed && (
              <Badge tone="red" className="whitespace-nowrap font-medium">
                سفارش با تاخیر
              </Badge>
            )}
            {batch.is_extra && (
              <Badge tone="blue" className="whitespace-nowrap font-medium">
                تولید اضافه
              </Badge>
            )}
            {batch.status === "waiting_for_warehouse_receipt" &&
              !batch.warehouse_receipt_ready && (
                <Badge tone="amber" className="whitespace-nowrap font-medium">
                  در انتظار موجودی انبار
                </Badge>
              )}
            {!(
              batch.status === "waiting_for_warehouse_receipt" &&
              !batch.warehouse_receipt_ready
            ) && (
              <Badge
                tone={STATUS_TONE[batch.status] ?? "gray"}
                className="whitespace-nowrap"
              >
                {batch.status_label ?? batch.status}
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-3 md:grid-cols-4">
          <DetailItem label="تعداد کل سفارش:" value={batch.total_quantity} />
          <DetailItem label="تعداد تولید شیفت:" value={batch.quantity} />
          <DetailItem label="روز انجام پروژه:" value={projectDay} />
          <DetailItem
            label="شیفت انجام پروژه:"
            value={batch.slot?.shift_label}
          />
          <DetailItem
            label="زمان انجام پروژه:"
            value={
              batch.capacity_minutes != null
                ? `${batch.capacity_minutes} دقیقه`
                : null
            }
          />
          <DetailItem label="لاین انجام پروژه:" value={line} />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <BatchActions
            batch={batch}
            onOpen={onOpen}
            onApprove={onApprove}
            onBarcodes={onBarcodes}
            onAssignLine={onAssignLine}
            onStart={onStart}
            onOpenMonitor={onOpenMonitor}
            onOpenOperations={onOpenOperations}
            barcodesPending={barcodesPending}
            canManage={canManage}
            canViewMonitoring={canViewMonitoring}
          />
        </div>
      </div>
    </div>
  );
}

export function ProductionBatchesPage() {
  const router = useRouter();
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [tab, setTab] = useState<BatchFilterKey>("all");
  const [detailBatchId, setDetailBatchId] = useState<number | null>(null);
  // sady: بچ انتخاب‌شده برای مودال بررسی و تایید اقلام BOM
  const [approveBatch, setApproveBatch] = useState<ProductionBatch | null>(null);
  const [splitBatchId, setSplitBatchId] = useState<number | null>(null);
  const { page, perPage, resetToFirstPage } = useDataTableParams({
    defaultSortBy: "id",
  });
  const { data: stats } = useProductionBatchStats();

  const listParams: ProductionBatchQueryParams = {
    page,
    per_page: perPage,
    sort,
    ...(tab === "all"
      ? {}
      : tab === "waiting_for_stock"
        ? { status: "waiting_for_warehouse_receipt", warehouse_receipt_ready: false }
        : tab === "warehouse_ready"
          ? { status: "waiting_for_warehouse_receipt", warehouse_receipt_ready: true }
          : { status: tab }),
  };
  const { data, isLoading } = useProductionBatches(listParams);

  const activeCard = BATCH_FILTER_CARDS.find((card) => card.key === tab);

  const handleFilterChange = (next: BatchFilterKey) => {
    setTab(next);
    resetToFirstPage();
  };
  const barcodes = useBatchBarcodes();
  const startBatch = useStartBatch();
  const { data: permissions } = usePermissions();
  const canManage = canManageProductionOperations(permissions);
  const canViewMonitoring = canViewProductionMonitoring(permissions);

  const batches = data?.data ?? [];

  const handleBarcodes = (batchId: number) =>
    barcodes.mutate(batchId, {
      onError: async (error) => toast.error(await barcodesErrorMessage(error)),
    });

  const handleStart = (batch: ProductionBatch) =>
    startBatch.mutate(batch.id, {
      onSuccess: () => {
        toast.success("شروع تولید ثبت شد");
        router.push(
          `/dashboard/production/operations?batch=${batch.id}${
            batch.production_line ? `&line=${batch.production_line}` : ""
          }`
        );
      },
      onError: () => toast.error("شروع تولید ناموفق بود"),
    });

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5 text-right">
        <h1 className="text-xl font-bold text-gray-900">
          {tab === "all"
            ? "لیست تحویل اقلام BOM"
            : `لیست ${activeCard?.label ?? ""}`}
        </h1>
        <p className="text-xs text-gray-500">
          دریافت محصول، سفارش تاییدشده، تعداد، زمان تحویل موردنظر و بریف تصویری
        </p>
      </div>

      {/* sady: کارت‌های رنگی وضعیت — کلیک روی هر کارت فیلتر لیست را تغییر می‌دهد */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {BATCH_FILTER_CARDS.map((card) => (
          <StatCard
            key={card.key}
            label={card.label}
            value={stats?.[card.statKey] ?? 0}
            tone={card.tone}
            onClick={() => handleFilterChange(card.key)}
            active={tab === card.key}
          />
        ))}
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">
            مرتب‌سازی براساس:
          </span>
          <div className="w-48">
            <Select
              instanceId="batch-sort"
              options={SORT_OPTIONS}
              value={
                SORT_OPTIONS.find((option) => option.value === sort) ?? null
              }
              onChange={(option) =>
                setSort((option?.value as "newest" | "oldest") ?? "newest")
              }
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : batches.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {batches.map((batch) => (
            <BatchCard
              key={batch.id}
              batch={batch}
              onOpen={() => setDetailBatchId(batch.id)}
              onApprove={() => setApproveBatch(batch)}
              onBarcodes={() => handleBarcodes(batch.id)}
              onAssignLine={() =>
                router.push(`/dashboard/production/batches/${batch.id}/line`)
              }
              onStart={() => handleStart(batch)}
              onOpenMonitor={() =>
                router.push("/dashboard/production/monitoring")
              }
              onOpenOperations={() =>
                router.push(
                  `/dashboard/production/operations?batch=${batch.id}${
                    batch.production_line
                      ? `&line=${batch.production_line}`
                      : ""
                  }`
                )
              }
              barcodesPending={
                barcodes.isPending && barcodes.variables === batch.id
              }
              canManage={canManage}
              canViewMonitoring={canViewMonitoring}
            />
          ))}
        </div>
      )}

      {/* sady: مودال جزییات؛ با کلیک روی تایید اقلام بسته و مودال بررسی و تایید باز می‌شود */}
      <BatchDetailDrawer
        batchId={detailBatchId}
        onClose={() => setDetailBatchId(null)}
        onSplit={() => setSplitBatchId(detailBatchId)}
        onApproveRequest={(batch) => setApproveBatch(batch)}
      />

      {approveBatch && (
        <BatchApproveModal
          open={approveBatch != null}
          onClose={() => setApproveBatch(null)}
          batch={approveBatch}
          onApproved={() => setApproveBatch(null)}
        />
      )}

      {splitBatchId != null && (
        <SplitBatchModal
          batchId={splitBatchId}
          onClose={() => setSplitBatchId(null)}
        />
      )}
    </div>
  );
}
