// features/production-operations/components/production-operations-page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/utils";
import {
  canManageProductionOperations,
  canViewProductionMonitoring,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useProductionBatch,
  useProductionBatches,
} from "@/features/production-batches/hooks/use-production-batches";
import type { ProductionBatch } from "@/features/production-batches/types";
import { useProductionOperations, useActiveProductionStop } from "../hooks/use-production-operations";
import type {
  BulkScrapItem,
  OperationAction,
  TotalStopFormValues,
} from "../types";
import { BatchInfoCard } from "./batch-info-card";
import { BatchBriefCard } from "./batch-brief-card";
import { FinalizeBatchForm } from "./finalize-batch-form";
import { OperationActions } from "./operation-actions";
import { OperationSelectors } from "./operation-selectors";
import { QcScanner } from "./qc-scanner";
import { ScrapForm } from "./scrap-form";
import { TotalStopModal } from "./total-stop-modal";

const OPERATION_STATUSES = ["waiting_for_start", "started"] as const;

interface ProductionOperationsPageProps {
  initialBatchId?: number;
  initialLine?: number;
}

export function ProductionOperationsPage({
  initialBatchId,
  initialLine,
}: ProductionOperationsPageProps) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageProductionOperations(permissions);
  const canViewMonitoring = canViewProductionMonitoring(permissions);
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
  const {
    qcScan,
    qcScanAll,
    bulkScrap,
    updateUnitStatus,
    completeBatch,
    startBatch,
    stopProduction,
    resumeProduction,
  } = useProductionOperations();
  const { data: activeStop } = useActiveProductionStop(canViewMonitoring);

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

  const handleScanAll = () => {
    if (!batch) return;
    qcScanAll.mutate(batch.id, {
      onSuccess: (result) => {
        toast.success(
          `QC همه بسته‌ها انجام شد (${result.qc.scanned} از ${result.qc.target}).`
        );
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "QC همه بسته‌ها ناموفق بود.")),
    });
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

  const handleTotalStop = (values: TotalStopFormValues) => {
    stopProduction.mutate(
      {
        reason_id: values.reason_id,
        notes: values.notes || null,
        referred_to: values.referred_to ?? null,
      },
      {
        onSuccess: () => {
          toast.success("توقف کل تولید ثبت شد.");
          setStopOpen(false);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "ثبت توقف ناموفق بود.")),
      }
    );
  };

  const handleResume = () => {
    if (!activeStop) return;
    resumeProduction.mutate(activeStop.id, {
      onSuccess: () => toast.success("تولید ادامه یافت."),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "ادامه تولید ناموفق بود.")),
    });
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

  const handleStart = () => {
    if (!batch) return;
    startBatch.mutate(batch.id, {
      onSuccess: () => toast.success("شروع تولید ثبت شد."),
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "شروع تولید ناموفق بود.")),
    });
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

  const isScanning =
    qcScan.isPending || updateUnitStatus.isPending || qcScanAll.isPending;
  const isBusy =
    isScanning ||
    isBatchLoading ||
    bulkScrap.isPending ||
    completeBatch.isPending ||
    startBatch.isPending;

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

      {canViewMonitoring && activeStop && (
        <Alert tone="warning" title="تولید متوقف است">
          <p className="mb-3">
            علت: {activeStop.reason_title ?? "—"}
            {activeStop.notes ? ` — ${activeStop.notes}` : ""}
          </p>
          {canManage && (
            <Button
              variant="default"
              onClick={handleResume}
              disabled={resumeProduction.isPending}
            >
              {resumeProduction.isPending ? "در حال ادامه..." : "ادامه تولید"}
            </Button>
          )}
        </Alert>
      )}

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
          برای این لاین سفارشی در وضعیت «در انتظار شروع» یا «شروع شده» وجود
          ندارد.
        </Alert>
      ) : (
        <>
          <BatchInfoCard batch={batch} />
          <BatchBriefCard batch={batch} />

          {!canManage ? (
            <>
              <Alert tone="info" title="دسترسی مشاهده">
                <p>
                  برای انجام عملیات تولید به دسترسی مدیریت عملیات تولید نیاز است.
                </p>
              </Alert>
              <QcScanner
                ref={scannerInputRef}
                batch={batch}
                barcode={barcode}
                onBarcodeChange={setBarcode}
                onScan={handleScan}
                onScanAll={handleScanAll}
                isScanning={isBusy}
                isScanningAll={qcScanAll.isPending}
                readOnly
              />
            </>
          ) : batch.status === "waiting_for_start" ? (
            <Alert tone="info" title="در انتظار شروع تولید">
              <p className="mb-3">
                برای شروع عملیات اسمبل و اسکن QC، ابتدا تولید را شروع کنید.
              </p>
              <Button
                variant="default"
                onClick={handleStart}
                disabled={startBatch.isPending}
              >
                {startBatch.isPending ? "در حال شروع..." : "شروع تولید"}
              </Button>
            </Alert>
          ) : (
            <>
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
              ) : null}

              {/* Keep the finalize form mounted so its elapsed timer survives tab switches. */}
              <div className={activeAction === "finish" ? "block" : "hidden"}>
                <FinalizeBatchForm
                  key={batch.id}
                  batch={batch}
                  onComplete={handleComplete}
                  isPending={completeBatch.isPending}
                />
              </div>

              {activeAction === "qc" ? (
                <QcScanner
                  ref={scannerInputRef}
                  batch={batch}
                  barcode={barcode}
                  onBarcodeChange={setBarcode}
                  onScan={handleScan}
                  onScanAll={handleScanAll}
                  isScanning={isBusy}
                  isScanningAll={qcScanAll.isPending}
                />
              ) : null}
            </>
          )}
        </>
      )}

      {canManage && (
        <TotalStopModal
          open={stopOpen}
          onClose={() => {
            setStopOpen(false);
            setActiveAction("qc");
          }}
          onSubmit={handleTotalStop}
          isPending={stopProduction.isPending}
        />
      )}
    </div>
  );
}
