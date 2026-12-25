"use client";

// features/production-batches/components/batch-line-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import {
  useAssignBatchLine,
  useProductionBatch,
} from "../hooks/use-production-batches";

const LINE_OPTIONS = [1, 2, 3, 4, 5, 6].map((value) => ({
  value,
  label: `لاین ${value}`,
}));

const STAGE_TABS = [
  { value: "waiting_for_warehouse_receipt", label: "دریافت اقلام" },
  { value: "waiting_for_production_line", label: "لاین تولید" },
  { value: "waiting_for_start", label: "در انتظار شروع" },
  { value: "started", label: "در حال تولید" },
];

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex flex-col gap-1 text-right">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-bold text-gray-800">{value ?? "—"}</span>
    </div>
  );
}

/** Assign the production line to a batch (§14b). */
export function BatchLinePage({ batchId }: { batchId: number }) {
  const router = useRouter();
  const { data: batch, isLoading } = useProductionBatch(batchId);
  const assignLine = useAssignBatchLine();
  const [line, setLine] = useState(1);
  const [syncedId, setSyncedId] = useState<number | null>(null);

  if (batch && batch.id !== syncedId) {
    setSyncedId(batch.id);
    setLine(batch.production_line ?? 1);
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!batch) return null;

  const back = () => router.push("/dashboard/production/batches");
  const image = batch.brief?.image ?? batch.bundle?.featured_image;
  const projectDay = batch.slot
    ? [batch.slot.weekday_label, batch.slot.date].filter(Boolean).join(" - ")
    : null;

  const handleSubmit = () => {
    assignLine.mutate(
      { id: batchId, productionLine: line },
      {
        onSuccess: () => {
          toast.success("لاین تولید ثبت شد");
          back();
        },
        onError: () => toast.error("ثبت لاین تولید ناموفق بود"),
      }
    );
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="border-b border-gray-200 pb-5 text-right">
        <h1 className="text-xl font-bold text-gray-900">تعیین لاین تولید</h1>
      </div>

      <div className="flex justify-center">
        <FilterPills
          options={STAGE_TABS}
          value="waiting_for_production_line"
          onChange={(value) =>
            router.push(`/dashboard/production/batches?status=${value}`)
          }
        />
      </div>

      <SectionCard contentClassName="flex flex-col gap-6 p-6">
        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white md:flex-row">
          {/* sady: نسبت تصویر 1:1 (مربع) */}
          <div className="relative flex aspect-square w-full shrink-0 items-center justify-center bg-[#f1f3f5] p-6 md:w-64">
            {image ? (
              <MediaImage
                src={image}
                alt={batch.bundle?.name ?? ""}
                fill
                sizes="256px"
                className="object-cover"
              />
            ) : (
              <span className="text-sm text-gray-500">تصویر بریف محصول</span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 p-5">
            <div className="border-b border-gray-100 pb-3 text-right">
              <h2 className="mb-1 text-base font-bold text-gray-900">
                {batch.bundle?.name ?? `محصول #${batch.invoice_item_id}`}
              </h2>
              <div className="flex items-center justify-end gap-2 text-xs text-gray-500">
                <span>
                  {batch.customer?.legal_name ?? "—"} - شماره فاکتور:{" "}
                  <span dir="ltr">{batch.invoice_number ?? "—"}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-3 md:grid-cols-4">
              <DetailItem label="تعداد کل سفارش:" value={batch.total_quantity} />
              <DetailItem label="تعداد تولید شیفت:" value={batch.quantity} />
              <DetailItem label="روز انجام پروژه:" value={projectDay} />
              <DetailItem
                label="شیفت انجام پروژه:"
                value={batch.slot?.shift_label}
              />
              <DetailItem
                label="زمان انجام پروژه:"
                value={
                  batch.capacity_minutes != null
                    ? `${batch.capacity_minutes} دقیقه`
                    : null
                }
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-gray-200 pt-6">
          <div className="text-right">
            <h3 className="mb-1 text-base font-bold text-gray-900">
              لاین تولید
            </h3>
            <p className="text-xs text-gray-500">
              لاین انجام پروژه را انتخاب کنید.
            </p>
          </div>
          <Select
            instanceId="batch-line"
            options={LINE_OPTIONS}
            value={LINE_OPTIONS.find((option) => option.value === line) ?? null}
            onChange={(option) => setLine(Number(option?.value ?? 1))}
          />
        </div>
      </SectionCard>

      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={back}>
          مرحله قبل
        </Button>
        <Button
          variant="default"
          onClick={handleSubmit}
          disabled={assignLine.isPending}
        >
          {assignLine.isPending
            ? "در حال ثبت..."
            : "افزودن پروژه به صف انتظار اسمبل"}
        </Button>
      </div>
    </div>
  );
}
