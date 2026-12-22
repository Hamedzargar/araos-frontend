// features/production-reports/components/finalized-batches-page.tsx
"use client";

import { useState } from "react";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatPrice, getApiErrorMessage } from "@/lib/utils";
import {
  canManageFinalizedBatches,
  canManageProductionBatches,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import type { FinalizedBatch } from "@/features/production-batches/types";
import {
  useFinalizedBatches,
  useSendToDelivery,
} from "../hooks/use-production-reports";
import { FinalizedBatchCard } from "./finalized-batch-card";

function exportCsv(batches: FinalizedBatch[]) {
  const header = [
    "bundle",
    "target_quantity",
    "healthy_quantity",
    "actual_seconds",
    "scrap_records_count",
    "stop_count",
    "delivery_status",
  ];
  const rows = batches.map((batch) => [
    batch.bundle?.name ?? `Batch ${batch.id}`,
    batch.target_quantity ?? batch.quantity,
    batch.healthy_quantity ?? 0,
    batch.actual_seconds,
    batch.scrap_records_count,
    batch.stop_count,
    batch.delivery_status,
  ]);
  const csv = [header, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finalized-batches.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function FinalizedBatchesPage() {
  const [page, setPage] = useState(1);
  const perPage = 15;
  const { data, isLoading, isError, error } = useFinalizedBatches({
    page,
    per_page: perPage,
  });
  const sendToDelivery = useSendToDelivery();
  const { data: permissions } = usePermissions();
  const canSend =
    canManageProductionBatches(permissions) ||
    canManageFinalizedBatches(permissions);

  const batches = data?.data ?? [];
  const meta = data?.meta;

  const handleSend = (batchId: number) => {
    sendToDelivery.mutate(batchId, {
      onSuccess: () => toast.success("به واحد تحویل ارسال شد."),
      onError: (error) =>
        toast.error(
          getApiErrorMessage(error, "ارسال به واحد تحویل ناموفق بود.")
        ),
    });
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-start">
        <div className="flex flex-col gap-1.5 text-right">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-gray-900">
              گزارش تکمیل اسمبل و تحویل
            </h1>
            <Info className="h-5 w-5 text-gray-800" />
          </div>
          <p className="text-xs text-gray-500">
            تجمعی گزارش شامل زمان واقعی، ضایعات و تاخیرها و تحویل به واحد تحویل
          </p>
        </div>
        <Button
          variant="outline"
          className="shrink-0 px-6 py-2 text-xs"
          onClick={() => exportCsv(batches)}
          disabled={batches.length === 0}
        >
          خروجی اکسل
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : isError ? (
        <Alert tone="danger" title="خطا در دریافت گزارش">
          {getApiErrorMessage(error, "دریافت گزارش تکمیل اسمبل ناموفق بود.")}
        </Alert>
      ) : batches.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">
          موردی یافت نشد.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {batches.map((batch) => (
            <FinalizedBatchCard
              key={batch.id}
              batch={batch}
              onSendToDelivery={() => handleSend(batch.id)}
              isSending={
                sendToDelivery.isPending &&
                sendToDelivery.variables === batch.id
              }
              canSend={canSend}
            />
          ))}
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={() =>
                setPage((current) => Math.min(meta.last_page, current + 1))
              }
              disabled={page >= meta.last_page}
            >
              بعدی
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
            >
              قبلی
            </Button>
          </div>
          <span className="text-xs text-gray-500">
            صفحه {formatPrice(page)} از {formatPrice(meta.last_page)}
          </span>
        </div>
      )}
    </div>
  );
}
