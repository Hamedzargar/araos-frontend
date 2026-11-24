// features/production-monitoring/components/production-monitoring-page.tsx
"use client";

import { useState } from "react";
import { Info, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/lib/utils";
import { useProductionMonitoring } from "../hooks/use-production-monitoring";
import { CurrentOrderCard } from "./current-order-card";
import { EventsPanel } from "./events-panel";
import { LineBatchCard } from "./line-batch-card";
import { ShiftSummaryCard } from "./shift-summary-card";

const LINE_TABS = [
  { key: "all", label: "همه" },
  ...[1, 2, 3, 4, 5, 6].map((line) => ({
    key: String(line),
    label: `لاین ${line}`,
  })),
];

export function ProductionMonitoringPage() {
  const [line, setLine] = useState("all");
  const [slotId, setSlotId] = useState<number | undefined>();
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const productionLine = line === "all" ? undefined : Number(line);
  const { data, isLoading, isError, error } = useProductionMonitoring({
    production_line: productionLine,
    slot_id: slotId,
  });

  const shift = data?.shift ?? null;
  const summary = data?.summary ?? null;
  const lines = data?.lines ?? [];
  const events = data?.events ?? [];
  const activeStop = data?.active_stop ?? null;
  const startedSlots = data?.started_slots ?? [];
  const selectedSlot =
    startedSlots.find((slot) => slot.id === slotId) ??
    startedSlots.find((slot) => slot.is_current) ??
    startedSlots[0];
  const slotOptions = startedSlots.map((slot) => ({
    value: slot.id,
    label: `${slot.shift_label} - ${slot.date} (${slot.batches_count})`,
  }));

  const batches = lines.flatMap((line) =>
    line.batches.map((batch) => ({ line, batch }))
  );
  const selectedBatch =
    batches.find(({ batch }) => batch.id === selectedBatchId)?.batch ??
    batches[0]?.batch ??
    null;

  return (
    <div className="flex w-full justify-center">
      <div className="flex w-full flex-col gap-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900">
              مانیتورینگ زنده خط اسمبل
            </h1>
            <Info className="h-5 w-5 text-gray-800" />
          </div>
          <p className="text-right text-xs text-gray-500">
            نمایش سفارش جاری، تایمر واقعی، ثبت بسته سالم/ضایعات و توقف‌ها
          </p>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-main-500" />
          </div>
        ) : isError ? (
          <Alert tone="danger" title="خطا در دریافت اطلاعات مانیتورینگ">
            {getApiErrorMessage(error, "دریافت اطلاعات مانیتورینگ ناموفق بود.")}
          </Alert>
        ) : (
          <>
            {startedSlots.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-gray-700">
                  شیفت‌های دارای بچ شروع‌شده
                </span>
                <Select
                  instanceId="monitoring-slot"
                  options={slotOptions}
                  value={
                    slotOptions.find(
                      (option) => option.value === selectedSlot?.id
                    ) ?? null
                  }
                  onChange={(option) =>
                    setSlotId(option ? Number(option.value) : undefined)
                  }
                />
              </div>
            )}

            {activeStop && (
              <Alert tone="warning" title="تولید متوقف است">
                علت: {activeStop.reason_title ?? "—"}
              </Alert>
            )}

            {!shift || !summary ? (
              <Alert tone="info" title="شیفتی برای نمایش وجود ندارد">
                برای این شیفت بچ شروع‌شده‌ای وجود ندارد.
              </Alert>
            ) : (
              <>
                <ShiftSummaryCard shift={shift} summary={summary} />

                <div className="flex flex-col gap-6 rounded-xl border border-gray-200 p-6">
                  <div className="border-b border-gray-100 pb-4 text-right">
                    <h2 className="text-base font-bold text-gray-900">
                      لاین‌های فعال در {shift.shift_label}
                    </h2>
                  </div>

                  <Tabs
                    items={LINE_TABS}
                    value={line}
                    onChange={(next) => {
                      setLine(next);
                      setSelectedBatchId(null);
                    }}
                    variant="content"
                    tone="dark"
                  />

                  {batches.length === 0 ? (
                    <p className="py-10 text-center text-sm text-gray-400">
                      در این شیفت بچ تولیدی ثبت نشده است.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {batches.map(({ line: batchLine, batch }) => (
                        <LineBatchCard
                          key={batch.id}
                          line={batchLine}
                          batch={batch}
                          selected={selectedBatch?.id === batch.id}
                          onSelect={() => setSelectedBatchId(batch.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <CurrentOrderCard
                    key={selectedBatch?.id ?? "none"}
                    batch={selectedBatch}
                  />
                  <EventsPanel events={events} />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
