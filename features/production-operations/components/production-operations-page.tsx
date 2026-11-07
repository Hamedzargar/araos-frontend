// features/production-operations/components/production-operations-page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { getApiErrorMessage } from "@/lib/utils";
import {
  useProductionBatch,
  useProductionBatches,
} from "@/features/production-batches/hooks/use-production-batches";
import type { ProductionBatch } from "@/features/production-batches/types";
import { useProductionOperations } from "../hooks/use-production-operations";
import type {
  BulkScrapItem,
  OperationAction,
  StopFormValues,
} from "../types";
import { BatchInfoCard } from "./batch-info-card";
import { FinalizeBatchForm } from "./finalize-batch-form";
import { OperationActions } from "./operation-actions";
import { OperationSelectors } from "./operation-selectors";
import { QcScanner } from "./qc-scanner";
import { ScrapForm } from "./scrap-form";
import { StopModal } from "./stop-modal";

const OPERATION_STATUSES = ["waiting_for_assemble", "assembling"] as const;

interface ProductionOperationsPageProps {
  initialBatchId?: number;
  initialLine?: number;
}

export function ProductionOperationsPage({
  initialBatchId,
  initialLine,
}: ProductionOperationsPageProps) {
  const router = useRouter();
  const [line, setLine] = useState(initialLine ?? 1);
  const [batchId, setBatchId] = useState<number | undefined>(initialBatchId);
  const [activeAction, setActiveAction] = useState<OperationAction>("qc");
  const [barcode, setBarcode] = useState("");
  const [stopOpen, setStopOpen] = useState(false);
  const scannerInputRef = useRef<HTMLInputElement>(null);

  const { data: listData, isLoading: isListLoading } = useProductionBatches({
    production_line: line,
    per_page: 100,
  });
  const { qcScan, stop, bulkScrap, updateUnitStatus, completeBatch } =
    useProductionOperations();

  const operationBatches = useMemo(
    () =>
      (listData?.data ?? []).filter((batch) =>
        (OPERATION_STATUSES as readonly string[]).includes(batch.status)
      ),
    [listData]
  );

  const effectiveBatchId = batchId ?? operationBatches[0]?.id;
  const { data: batchDetail, isLoading: isBatchLoading } = useProductionBatch(
    effectiveBatchId ?? 0
  );

  const batch: ProductionBatch | null =
    batchDetail ??
    operationBatches.find((item) => item.id === effectiveBatchId) ??
    null;

  const batchOptions = useMemo(() => {
    const list = [...operationBatches];
    if (batch && !list.some((item) => item.id === batch.id)) {
      list.unshift(batch);
    }
    return list;
  }, [operationBatches, batch]);

  const handleLineChange = (nextLine: number) => {
    setLine(nextLine);
    setBatchId(undefined);
    setBarcode("");
  };

  const handleBatchChange = (nextBatchId: number) => {
    setBatchId(nextBatchId);
    setBarcode("");
  };

  const handleScan = () => {
    const code = barcode.trim();
    if (!code || !batch) return;

    const unit = (batch.units ?? []).find(
      (item) => item.assemble_barcode === code
    );

    if (!unit) {
      toast.error("بارکد در این سفارش یافت نشد.");
      return;
    }

    if (unit.status === "qc_passed") {
      toast.info("این بسته قبلاً اسکن شده است.");
      setBarcode("");
      return;
    }

    if (unit.status === "scrap" || unit.status === "stopped") {
      toast.error("این بسته قابل اسکن نیست.");
      return;
    }

    const runQcScan = () => {
      qcScan.mutate(
        { batchId: batch.id, barcode: code },
        {
          onSuccess: (result) => {
            if (result.already_scanned) {
              toast.info("این بسته قبلاً اسکن شده است.");
            } else {
              toast.success("بسته با موفقیت تایید شد.");
            }
            setBarcode("");
          },
          onError: (error) =>
            toast.error(getApiErrorMessage(error, "اسکن بسته ناموفق بود.")),
        }
      );
    };

    if (unit.status === "queued") {
      updateUnitStatus.mutate(
        { unitId: unit.id, payload: { status: "assembled" } },
        {
          onSuccess: runQcScan,
          onError: (error) =>
            toast.error(
              getApiErrorMessage(error, "شروع اسمبل بسته ناموفق بود.")
            ),
        }
      );
    } else {
      runQcScan();
    }
  };

  const handleFinish = () => {
    toast.success("عملیات اسمبل به پایان رسید.");
    router.push("/dashboard/production/monitoring");
  };

  useEffect(() => {
    if (activeAction === "qc") {
      scannerInputRef.current?.focus();
    }
  }, [activeAction]);

  const handleAction = (action: OperationAction) => {
    setActiveAction(action);
    if (action === "stop") {
      setStopOpen(true);
    }
  };

  const handleComplete = () => {
    if (!batch) return;
    completeBatch.mutate(
      { batchId: batch.id, payload: { completion_notes: null } },
      {
        onSuccess: () => {
          toast.success("اتمام اسمبل ثبت شد.");
          router.push("/dashboard/production/finalized");
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "ثبت اتمام اسمبل ناموفق بود.")
          ),
      }
    );
  };

  const handleScrap = async (items: BulkScrapItem[]) => {
    if (!batch) return;
    await new Promise<void>((resolve, reject) => {
      bulkScrap.mutate(
        { batchId: batch.id, payload: { items } },
        {
          onSuccess: () => {
            toast.success("درخواست ضایعات به انبار ارسال شد.");
            resolve();
          },
          onError: (error) => {
            toast.error(
              getApiErrorMessage(error, "ثبت درخواست ضایعات ناموفق بود.")
            );
            reject(error);
          },
        }
      );
    });
  };

  const handleStop = (values: StopFormValues) => {
    if (!batch) return;
    stop.mutate(
      { batchId: batch.id, payload: values },
      {
        onSuccess: () => {
          toast.success("توقف ثبت شد.");
          setStopOpen(false);
          setBatchId(undefined);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت توقف ناموفق بود.")),
      }
    );
  };

  const isScanning = qcScan.isPending || updateUnitStatus.isPending;
  const isBusy =
    isScanning ||
    isBatchLoading ||
    bulkScrap.isPending ||
    completeBatch.isPending;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5 text-right">
        <div className="flex items-center justify-end gap-2">
          <h1 className="text-xl font-bold text-gray-900">مرکز عملیات تولید</h1>
          <Info className="h-5 w-5 text-gray-800" />
        </div>
        <p className="text-xs text-gray-500">
          ابتدا لاین و سفارش را انتخاب کنید، سپس یکی از عملیات‌های زیر را انجام
          دهید. نتیجه هر عملیات بلافاصله در صفحه «مانیتورینگ» به‌صورت فقط‌خواندنی
          نمایش داده می‌شود.
        </p>
      </div>

      <OperationSelectors
        line={line}
        onLineChange={handleLineChange}
        batchId={effectiveBatchId}
        onBatchChange={handleBatchChange}
        batches={batchOptions}
        isLoading={isListLoading}
      />

      {isBatchLoading && !batch ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : !batch ? (
        <Alert tone="info" title="سفارشی برای عملیات یافت نشد">
          برای این لاین سفارشی در وضعیت «در انتظار اسمبل» یا «در حال اسمبل»
          وجود ندارد.
        </Alert>
      ) : (
        <>
          <BatchInfoCard batch={batch} />

          <OperationActions
            activeAction={activeAction}
            onSelect={handleAction}
            disabled={isBusy}
          />

          {activeAction === "scrap" ? (
            <ScrapForm
              key={batch.id}
              batch={batch}
              onSubmit={handleScrap}
              onCancel={() => setActiveAction("qc")}
              isPending={bulkScrap.isPending}
            />
          ) : activeAction === "finish" ? (
            <FinalizeBatchForm
              batch={batch}
              onComplete={handleComplete}
              isPending={completeBatch.isPending}
            />
          ) : (
            <QcScanner
              ref={scannerInputRef}
              batch={batch}
              barcode={barcode}
              onBarcodeChange={setBarcode}
              onScan={handleScan}
              isScanning={isBusy}
              onFinish={handleFinish}
            />
          )}
        </>
      )}

      <StopModal
        open={stopOpen}
        onClose={() => setStopOpen(false)}
        onSubmit={handleStop}
        isPending={stop.isPending}
      />
    </div>
  );
}
