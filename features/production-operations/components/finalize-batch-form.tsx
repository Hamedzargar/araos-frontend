// features/production-operations/components/finalize-batch-form.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatPrice } from "@/lib/utils";
import type { ProductionBatch } from "@/features/production-batches/types";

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

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
      <div className="border-b border-gray-100 pb-4 text-right">
        <h3 className="mb-1 text-base font-bold text-gray-900">
          اتمام اسمبل - {batch.bundle?.name ?? `بچ #${batch.id}`}
        </h3>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 rounded-xl bg-[#f3f4f6] p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <Badge
              tone="gray"
              className="whitespace-nowrap px-4 py-1.5 text-[11px]"
            >
              {batch.status_label ?? batch.status}
            </Badge>
            <p className="text-sm font-bold text-gray-800">
              تا تکمیل نشدن کل تعداد (اسکن QC)، اتمام اسمبل غیرفعال است.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-800">پیشرفت QC</span>
              <span className="text-gray-500">
                {formatPrice(qc.scanned)} از {formatPrice(qc.target)}
              </span>
            </div>
            <Progress value={qc.progress_percent} tone="gray" />
          </div>
        </div>

        <div>
          <Button
            variant="default"
            className={
              canComplete
                ? "bg-black px-6 py-2.5 text-sm hover:bg-gray-800"
                : "cursor-not-allowed bg-[#d1d5db] px-6 py-2.5 text-sm text-gray-500"
            }
            onClick={onComplete}
            disabled={!canComplete}
          >
            {isPending ? "در حال ثبت..." : "تایید اتمام اسمبل و ارسال گزارش"}
          </Button>
        </div>
      </div>
    </div>
  );
}
