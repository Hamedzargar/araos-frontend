// features/credits/components/credit-product-info.tsx
import { ImageIcon } from "lucide-react";
import { MediaImage } from "@/components/ui/media-image";
import { formatPrice } from "@/lib/utils";
import type { PreInvoice } from "@/features/pre-invoices/types";

function Spec({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-gray-200 p-3 text-center">
      <span className="text-[11px] text-gray-500">{label}</span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}

export function CreditProductInfo({ invoice }: { invoice: PreInvoice }) {
  const item = invoice.items?.[0];
  const bundle = item?.bundle;

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex-1 text-right">
          <h2 className="mb-1 text-base font-bold text-gray-900">
            {bundle?.name ?? "—"}
          </h2>
          <p className="text-xs text-gray-500">
            {bundle?.description ?? "—"}
          </p>
        </div>
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#f1f3f5] text-gray-400">
          {bundle?.featured_image ? (
            <MediaImage
              src={bundle.featured_image}
              alt={bundle.name}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Spec
          label="نوع محصول"
          value={<span dir="ltr">{bundle?.bundle_type ?? "—"}</span>}
        />
        <Spec
          label="مشتری"
          value={invoice.customer?.legal_name ?? "—"}
        />
        <Spec
          label="تعداد سفارش"
          value={`${formatPrice(item?.quantity ?? 0)} عدد`}
        />
        <Spec
          label="تعداد اجزای BOM"
          value={`${formatPrice(item?.selections?.length ?? 0)} قلم`}
        />
        <Spec label="تاریخ تحویل" value={item?.delivery_date ?? "—"} />
      </div>
    </div>
  );
}
