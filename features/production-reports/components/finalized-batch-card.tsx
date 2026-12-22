// features/production-reports/components/finalized-batch-card.tsx
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice } from "@/lib/utils";
import type { FinalizedBatch } from "@/features/production-batches/types";

function StatRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-[#f8f9fa] p-3 text-xs">
      <span className="text-gray-500">{label}</span>
      <span className="font-bold text-gray-800">{value}</span>
    </div>
  );
}

interface FinalizedBatchCardProps {
  batch: FinalizedBatch;
  onSendToDelivery: () => void;
  isSending: boolean;
  canSend: boolean;
}

export function FinalizedBatchCard({
  batch,
  onSendToDelivery,
  isSending,
  canSend,
}: FinalizedBatchCardProps) {
  const target = batch.target_quantity ?? batch.quantity;
  const healthy = batch.healthy_quantity ?? 0;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
      <div className="flex flex-col items-start justify-between gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
        <div className="text-right">
          <h2 className="mb-1 text-sm font-bold text-gray-900">
            {batch.bundle?.name ?? `بچ #${batch.production_number ?? batch.id}`}
          </h2>
          <p className="text-xs text-gray-500">
            تعداد تایید شده: {formatPrice(target)} عدد
          </p>
        </div>

        {batch.delivery_status === "delivered" ? (
          <Badge tone="gray" className="shrink-0 px-3 py-1.5 text-[11px]">
            به واحد ارسال تحویل شده است
          </Badge>
        ) : canSend ? (
          <Button
            variant="default"
            className="shrink-0 bg-black px-6 py-2 text-xs hover:bg-gray-800"
            onClick={onSendToDelivery}
            disabled={isSending}
          >
            {isSending ? "در حال ارسال..." : "ارسال به واحد تحویل"}
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <StatRow
          label="تعداد تولید سالم"
          value={`${formatPrice(healthy)} از ${formatPrice(target)}`}
        />
        <StatRow
          label="زمان واقعی تولید سالم"
          value={<span dir="ltr">{formatDuration(batch.actual_seconds)}</span>}
        />
        <StatRow
          label="تعداد اسمبل‌شده"
          value={formatPrice(batch.assembled_quantity)}
        />
        <StatRow
          label="تعداد ضایعات"
          value={formatPrice(batch.scrapped_quantity)}
        />
        <StatRow
          label="ضایعات ثبت‌شده"
          value={formatPrice(batch.scrap_records_count)}
        />
        <StatRow
          label="توقف‌های ثبت‌شده"
          value={formatPrice(batch.stop_count)}
        />
      </div>
    </div>
  );
}
