"use client";

// features/pre-invoices/components/shop-plp.tsx
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Boxes, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/ui/media-image";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { cn, formatPrice } from "@/lib/utils";
import type { Bundle } from "@/features/bundles/types/bundle.types";

const PER_PAGE = 12;

export function ShopPlp() {
  const searchParams = useSearchParams();
  const search = searchParams.get("search")?.trim() || undefined;
  const searchKey = search ?? "";
  // Page is tied to the current search term so a new search resets to page 1
  // without a setState-in-effect.
  const [paging, setPaging] = useState({ key: searchKey, page: 1 });
  const page = paging.key === searchKey ? paging.page : 1;
  const goToPage = (next: number) => setPaging({ key: searchKey, page: next });

  const { data, isLoading } = useBundles({
    page,
    per_page: PER_PAGE,
    search,
  });

  const bundles = data?.data ?? [];
  const meta = data?.meta;
  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="فروشگاه"
        description={
          search ? `نتایج جست‌وجو برای «${search}»` : "انتخاب محصول برای ساخت پیش‌فاکتور"
        }
      />

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : bundles.length === 0 ? (
        <p className="rounded-lg bg-white px-4 py-10 text-center text-sm text-gray-500">
          محصولی یافت نشد.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} />
          ))}
        </div>
      )}

      {lastPage > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-xs text-gray-600">
          <span>
            صفحه <span className="font-medium text-gray-900">{currentPage}</span>{" "}
            از <span className="font-medium text-gray-900">{lastPage}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goToPage(Math.max(1, page - 1))}
              className="rounded border px-3 py-1 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              قبلی
            </button>
            <button
              type="button"
              disabled={currentPage >= lastPage}
              onClick={() => goToPage(page + 1)}
              className="rounded border px-3 py-1 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              بعدی
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BundleCard({ bundle }: { bundle: Bundle }) {
  const isSellable = bundle.is_sellable === true;
  const price = bundle.bundle_price ?? bundle.price;

  const body = (
    <>
      {/* sady: نسبت تصویر 1:1 (مربع) */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        {bundle.featured_image ? (
          <MediaImage
            src={bundle.featured_image}
            alt={bundle.name}
            fill
            sizes="(max-width: 640px) 100vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <Boxes className="h-10 w-10" />
          </div>
        )}
        <Badge
          tone={isSellable ? "green" : "gray"}
          className="absolute right-2 top-2"
        >
          {isSellable ? "قابل فروش" : "غیرقابل فروش"}
        </Badge>
      </div>
      <div className="space-y-2 p-4">
        <p className="truncate font-semibold text-gray-900">{bundle.name}</p>
        <p className="text-sm text-gray-500">
          {price != null ? `${formatPrice(price)} ریال` : "قیمت ثبت نشده"}
        </p>
      </div>
    </>
  );

  if (!isSellable) {
    return (
      <div
        aria-disabled="true"
        className="cursor-not-allowed overflow-hidden rounded-xl border border-gray-200 bg-white opacity-60"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/shop/${bundle.id}`}
      className={cn(
        "overflow-hidden rounded-xl border border-gray-200 bg-white transition",
        "hover:border-main-400 hover:shadow-sm"
      )}
    >
      {body}
    </Link>
  );
}
