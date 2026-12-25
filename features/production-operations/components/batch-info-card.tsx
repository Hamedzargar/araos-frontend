// features/production-operations/components/batch-info-card.tsx
import { MediaImage } from "@/components/ui/media-image";
import type { ProductionBatch } from "@/features/production-batches/types";

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex flex-col gap-1 text-right">
      <span className="text-gray-500">{label}</span>
      <span className="font-bold text-gray-800">{value ?? "—"}</span>
    </div>
  );
}

export function BatchInfoCard({ batch }: { batch: ProductionBatch }) {
  const image = batch.brief?.image ?? batch.bundle?.featured_image;
  const projectDay = batch.slot
    ? [batch.slot.weekday_label, batch.slot.date].filter(Boolean).join(" - ")
    : null;
  const line =
    batch.production_line_label ??
    (batch.production_line ? `لاین ${batch.production_line}` : null);

  return (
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
            {batch.bundle?.name ?? `بچ #${batch.production_number ?? batch.id}`}
          </h2>
          <div className="flex items-center justify-end gap-2 text-xs text-gray-500">
            <span>{batch.customer?.legal_name ?? "—"}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs md:grid-cols-3">
          <DetailItem
            label="تعداد تایید شده:"
            value={`${batch.quantity} عدد`}
          />
          <DetailItem
            label="زمان تحویل مورد نظر:"
            value={batch.delivery_date}
          />
          <DetailItem label="روز انجام پروژه:" value={projectDay} />
          <DetailItem
            label="شیفت انجام پروژه:"
            value={batch.slot?.shift_label}
          />
          <DetailItem label="لاین انجام پروژه:" value={line} />
        </div>
      </div>
    </div>
  );
}
