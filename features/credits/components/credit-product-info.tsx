// features/credits/components/credit-product-info.tsx
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { MediaImage } from "@/components/ui/media-image";
import { formatPrice } from "@/lib/utils";
import type { PreInvoice } from "@/features/pre-invoices/types";
import type { Bundle } from "@/features/bundles/types/bundle.types";

function Spec({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-gray-200 p-3 text-center">
      <span className="text-[11px] text-gray-500">{label}</span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}

export function CreditProductInfo({
  invoice,
  bundle: fullBundle,
  onDetailsClick,
}: {
  invoice: PreInvoice;
  // sady: دیتای کامل محصول از /admin/bundles/{id} برای عکس و توضیحات کامل‌تر
  bundle?: Bundle | null;
  // sady: باز کردن مودال «جزییات بیشتر» محصول
  onDetailsClick?: () => void;
}) {
  const item = invoice.items?.[0];
  const bundle = item?.bundle;
  const name = fullBundle?.name ?? bundle?.name;
  const description =
    fullBundle?.site_description ??
    fullBundle?.sale_description ??
    bundle?.description;
  const featuredImage = fullBundle?.featured_image ?? bundle?.featured_image;

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-gray-200 p-5">
      {/* sady: عکس و نام محصول کنار هم در سمت راست؛ دکمه‌ها در سمت چپ */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#f1f3f5] text-gray-400">
            {featuredImage ? (
              <MediaImage
                src={featuredImage}
                alt={name ?? "محصول"}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <ImageIcon className="h-6 w-6" />
            )}
          </div>
          <div className="text-right">
            <h2 className="mb-1 text-base font-bold text-gray-900">
              {name ?? "—"}
            </h2>
            <p className="text-xs text-gray-500">{description ?? "—"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onDetailsClick && (
            <button
              type="button"
              onClick={onDetailsClick}
              className="rounded-lg border border-zinc-900 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-gray-50"
            >
              جزییات بیشتر
            </button>
          )}
          <Link
            href={`/dashboard/pre-invoices/${invoice.id}/document`}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-gray-50"
          >
            مشاهده فاکتور
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Spec
          label="مشتری"
          value={invoice.customer?.legal_name ?? "—"}
        />
        <Spec
          label="تعداد سفارش"
          value={`${formatPrice(item?.quantity ?? 0)} عدد`}
        />
        <Spec
          label="مبلغ کل فاکتور"
          value={`${formatPrice(invoice.total ?? 0)} ریال`}
        />
      </div>
    </div>
  );
}
