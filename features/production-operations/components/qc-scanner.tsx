// features/production-operations/components/qc-scanner.tsx
"use client";

import { forwardRef } from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatPrice } from "@/lib/utils";
import type { ProductionBatch } from "@/features/production-batches/types";

interface QcScannerProps {
  batch: ProductionBatch;
  barcode: string;
  onBarcodeChange: (value: string) => void;
  onScan: () => void;
  onScanAll: () => void;
  isScanning: boolean;
  isScanningAll: boolean;
  readOnly?: boolean;
}

export const QcScanner = forwardRef<HTMLInputElement, QcScannerProps>(
  function QcScanner(
    {
      batch,
      barcode,
      onBarcodeChange,
      onScan,
      onScanAll,
      isScanning,
      isScanningAll,
      readOnly = false,
    },
    ref
  ) {
    const qc = batch.qc ?? {
      target: batch.quantity,
      scanned: 0,
      remaining: batch.quantity,
      progress_percent: 0,
      is_complete: false,
    };
    const scannedUnits = (batch.units ?? []).filter(
      (unit) => unit.status === "qc_passed"
    );

    return (
      <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col gap-2 text-right">
          <h3 className="text-base font-bold text-gray-900">
            اسکن QC / بسته سالم — {batch.bundle?.name ?? `بچ #${batch.id}`}
          </h3>
          <div className="flex justify-end">
            <Badge tone={batch.status === "started" ? "green" : "gray"}>
              {batch.status_label ?? batch.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="qc-barcode"
            className="text-xs font-bold text-gray-800"
          >
            بارکد را وارد یا اسکن کنید
          </label>
          <Input
            id="qc-barcode"
            ref={ref}
            value={barcode}
            onChange={(event) => onBarcodeChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onScan();
              }
            }}
            placeholder="نمونه: BOX-2252"
            autoComplete="off"
            disabled={isScanning || readOnly}
          />
        </div>

        <div className="flex items-center justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onScanAll}
            disabled={
              isScanning ||
              isScanningAll ||
              batch.status !== "started" ||
              readOnly
            }
          >
            {isScanningAll ? "در حال QC همه..." : "QC همه"}
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-800">
              پیشرفت QC این سفارش
            </span>
            <span className="text-gray-500">
              {formatPrice(qc.scanned)} از {formatPrice(qc.target)}
            </span>
          </div>
          <Progress value={qc.progress_percent} tone="gray" />
        </div>

        <div>
          <h4 className="mb-3 text-right text-sm font-bold text-gray-900">
            بارکدهای ثبت‌شده QC
          </h4>
          {scannedUnits.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">
              هنوز بسته‌ای اسکن نشده است.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {scannedUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs"
                >
                  <div className="flex items-center gap-2 text-gray-700">
                    <span className="font-mono font-bold" dir="ltr">
                      {unit.assemble_barcode}
                    </span>
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="font-medium text-gray-600">
                    عملیات QC تایید شد
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
);
