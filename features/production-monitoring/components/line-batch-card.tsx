// features/production-monitoring/components/line-batch-card.tsx
"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn, formatDuration, formatPrice } from "@/lib/utils";
import { useLiveElapsed } from "../hooks/use-live-elapsed";
import {
  MONITORING_STATUS_TONE,
  QUEUED_BATCH_STATUSES,
  type MonitoringBatch,
  type MonitoringLine,
} from "../types";

interface LineBatchCardProps {
  line: MonitoringLine;
  batch: MonitoringBatch;
}

export function LineBatchCard({ line, batch }: LineBatchCardProps) {
  const isQueued = (QUEUED_BATCH_STATUSES as readonly string[]).includes(
    batch.display_status
  );
  const isDelivered =
    batch.display_status === "delivered" ||
    batch.display_status === "completed";
  const isRunning =
    batch.started_at != null && !batch.completed_at && !batch.stopped_at;
  const elapsed = useLiveElapsed(batch.elapsed_seconds, isRunning);
  const tone = MONITORING_STATUS_TONE[batch.display_status] ?? "gray";
  const lineLabel =
    batch.production_line_label ?? line.production_line_label;
  const invoiceNumber =
    batch.invoice?.pre_invoice_code ??
    batch.invoice?.number ??
    batch.invoice?.id;

  return (
    <div
      className={cn(
        "relative flex flex-col gap-4 rounded-xl border bg-white p-4",
        batch.is_current
          ? "border-2 border-gray-400 shadow-sm"
          : "border-gray-200",
        isQueued && "opacity-60"
      )}
    >
      {batch.is_current && (
        <span className="absolute left-0 top-0 h-2 w-2 rounded-bl-lg bg-blue-500" />
      )}

      <div className="flex items-center justify-between">
        <Badge tone={tone} className="gap-1 px-3 py-1 text-[10px]">
          {isDelivered && <Check className="h-3 w-3" />}
          {batch.display_status_label || batch.display_status}
        </Badge>
        <span className="text-sm font-bold">{lineLabel}</span>
      </div>

      <div className="text-right">
        <h3 className="mb-1 text-sm font-bold text-gray-900">
          {batch.bundle?.name ?? `بچ #${batch.production_number}`}
        </h3>
        <div className="text-[11px] text-gray-500">
          {batch.customer?.legal_name ?? "—"} - شماره فاکتور:{" "}
          <span dir="ltr">{invoiceNumber ?? "—"}</span>
        </div>
      </div>

      <div className="rounded-lg bg-gray-50 p-2 text-center text-xs font-bold text-gray-800">
        تخمین: {formatPrice(batch.estimated_duration_minutes)} دقیقه
      </div>

      <Progress value={batch.progress_percent} tone="green" />

      <div
        className="flex justify-between text-[10px] text-gray-500"
        dir="ltr"
      >
        <span>{formatDuration(elapsed)}</span>
        <span>
          {formatPrice(batch.assembled_quantity)}/
          {formatPrice(batch.target_quantity)} عدد
        </span>
      </div>
    </div>
  );
}
