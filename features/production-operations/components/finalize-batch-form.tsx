"use client";

// features/production-operations/components/finalize-batch-form.tsx
import { Clock, Package } from "lucide-react";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice } from "@/lib/utils";
import { useLiveElapsed } from "@/lib/use-live-elapsed";
import type { ProductionBatch } from "@/features/production-batches/types";

function elapsedSeconds(startedAt?: string | null): number {
  if (!startedAt) return 0;
  const start = new DateObject({ date: startedAt, calendar: persian });
  if (!start.isValid) return 0;
  return Math.max(
    0,
    Math.floor((Date.now() - start.toDate().getTime()) / 1000)
  );
}

interface FinalizeBatchFormProps {
  batch: ProductionBatch;
  onComplete: () => void;
  isPending: boolean;
}

export function FinalizeBatchForm({
  batch,
  onComplete,
  isPending,
}: FinalizeBatchFormProps) {
  const qc = batch.qc ?? {
    target: batch.quantity,
    scanned: 0,
    remaining: batch.quantity,
    progress_percent: 0,
    is_complete: false,
  };
  const canComplete = qc.is_complete && !isPending;
  const elapsed = useLiveElapsed(
    batch.elapsed_seconds ?? elapsedSeconds(batch.started_at),
    batch.status === "started"
  );
  const healthy = batch.healthy_quantity ?? qc.scanned;
  const target = batch.target_quantity ?? qc.target;

  return (
    <div className="flex w-full flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <Badge
          tone="green"
          className="border border-green-200 bg-green-50 px-4 py-1.5 text-xs font-medium text-green-700"
        >
          اتمام اسمبل
        </Badge>
        <h2 className="text-right text-lg font-bold text-gray-900">
          اتمام اسمبل - {batch.bundle?.name ?? `بچ #${batch.id}`}
        </h2>
      </div>

      <div className="mt-2 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-dashed border-gray-200 pb-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>تولید سالم ثبت‌شده</span>
            <Package className="h-4 w-4 text-gray-500" />
          </div>
          <span className="text-sm font-bold text-gray-900">
            {formatPrice(healthy)} از {formatPrice(target)}
          </span>
        </div>

        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>زمان سپری‌شده</span>
            <Clock className="h-4 w-4 text-gray-500" />
          </div>
          <span
            className="font-mono text-sm font-bold text-gray-900"
            dir="ltr"
          >
            {formatDuration(elapsed)}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <Button
          variant="default"
          className={
            canComplete
              ? "bg-black px-8 py-2.5 text-sm hover:bg-gray-800"
              : "cursor-not-allowed bg-[#d1d5db] px-8 py-2.5 text-sm text-gray-500"
          }
          onClick={onComplete}
          disabled={!canComplete}
        >
          {isPending ? "در حال ثبت..." : "تایید اتمام اسمبل و ارسال گزارش"}
        </Button>
      </div>
    </div>
  );
}
