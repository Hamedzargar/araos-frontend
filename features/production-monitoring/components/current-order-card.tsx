// features/production-monitoring/components/current-order-card.tsx
"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/ui/media-image";
import { Progress } from "@/components/ui/progress";
import { formatDuration, formatPrice } from "@/lib/utils";
import { useLiveElapsed } from "@/lib/use-live-elapsed";
import {
  MONITORING_STATUS_TONE,
  type MonitoringBatch,
} from "../types";

function MetricBox({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3 text-xs">
      <span className="text-gray-500">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}

interface CurrentOrderCardProps {
  batch: MonitoringBatch | null;
}

export function CurrentOrderCard({ batch }: CurrentOrderCardProps) {
  const isRunning = batch?.display_status === "started";
  const elapsed = useLiveElapsed(batch?.elapsed_seconds ?? 0, isRunning);

  if (!batch) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
        <h3 className="border-b border-gray-100 pb-3 text-right text-sm font-bold text-gray-900">
          مشخصات سفارش جاری
        </h3>
        <p className="py-10 text-center text-sm text-gray-400">
          سفارش جاری‌ای در حال اسمبل نیست.
        </p>
      </div>
    );
  }

  const image = batch.brief?.image ?? batch.bundle?.featured_image;
  const invoiceNumber =
    batch.invoice?.pre_invoice_code ??
    batch.invoice?.number ??
    batch.invoice?.id;
  const tone = MONITORING_STATUS_TONE[batch.display_status] ?? "gray";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="text-sm font-bold text-gray-900">مشخصات سفارش جاری</h3>
        <Badge tone={tone} className="px-3 py-1 text-[10px]">
          {batch.display_status_label || batch.display_status}
        </Badge>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-gray-100 bg-gray-50/50 p-3 sm:flex-row">
        <div className="flex-1 text-right">
          <h4 className="mb-1 text-sm font-bold">
            {batch.bundle?.name ?? `بچ #${batch.id}`}
          </h4>
          <div className="text-[11px] text-gray-600">
            {batch.customer?.legal_name ?? "—"} - شماره فاکتور:{" "}
            <span dir="ltr">{invoiceNumber ?? "—"}</span>
          </div>
          <div className="mt-1 text-[11px] text-gray-600">
            تاریخ شروع: {batch.started_at ?? "—"}
          </div>
          <div className="text-[11px] text-gray-600">
            زمان پیش‌بینی‌شده:{" "}
            {formatPrice(batch.estimated_duration_minutes)} دقیقه
          </div>
        </div>

        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white text-center text-[8px] text-gray-500">
          {image ? (
            <MediaImage
              src={image}
              alt={batch.bundle?.name ?? ""}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <span>
              تصویر بریف
              <br />
              محصول
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MetricBox
          label="تعداد هدف"
          value={formatPrice(batch.target_quantity)}
        />
        <MetricBox
          label="تعداد تولید سالم"
          value={formatPrice(batch.healthy_quantity)}
        />
        <MetricBox
          label="تعداد باقی‌مانده"
          value={formatPrice(batch.remaining_quantity)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-gray-800">پیشرفت تولید سالم</span>
          <span className="text-gray-500">
            {formatPrice(batch.progress_percent)} درصد
          </span>
        </div>
        <Progress value={batch.progress_percent} tone="green" />
        <div className="flex justify-end text-[10px] text-gray-500" dir="ltr">
          <span>
            {formatDuration(elapsed)} •{" "}
            {formatPrice(batch.assembled_quantity)}/
            {formatPrice(batch.target_quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
