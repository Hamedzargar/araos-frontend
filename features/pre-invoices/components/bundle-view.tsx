"use client";

// features/pre-invoices/components/bundle-view.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import {
  canViewShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { cn, formatPrice } from "@/lib/utils";
import { BomTable } from "./bom-table";

type ViewTab = "intro" | "bom";

const TABS: readonly TabItem<ViewTab>[] = [
  { key: "intro", label: "معرفی محصول" },
  { key: "bom", label: "اجزای BOM محصول" },
];

const DESCRIPTION_TOGGLE_THRESHOLD = 200;

function toNumber(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

/** Full-bleed bundle page (PDP) — product card + gallery + intro/BOM tabs. */
export function BundleView({ bundleId }: { bundleId: number }) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canView = canViewShop(permissions);
  const { data: bundle, isLoading } = useBundle(bundleId);
  const [tab, setTab] = useState<ViewTab>("intro");
  const [expanded, setExpanded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [hydrated, setHydrated] = useState(false);

  if (bundle && !hydrated) {
    setHydrated(true);
    setQuantity(bundle.moq?.level_one ?? bundle.minimum_order_quantity ?? 1);
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  const isSellable = bundle.is_sellable === true;
  const description = bundle.site_description ?? "";
  const isLong = description.length > DESCRIPTION_TOGGLE_THRESHOLD;
  const subtitle = bundle.sale_description ?? bundle.short_description;
  const unitPrice = toNumber(bundle.bundle_price);
  const moq = bundle.moq?.level_one ?? bundle.minimum_order_quantity ?? null;
  const total = unitPrice != null ? unitPrice * quantity : null;

  return (
    <div className="space-y-5 pb-4">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_2fr]">
        {/* Product details */}
        <div className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 lg:order-2">
          <div className="flex items-start justify-between gap-3">
            <Badge tone="gray">
              {bundle.bundle_type_label ??
                (bundle.bundle_type === "oem"
                  ? "OEM"
                  : bundle.bundle_type === "odm"
                    ? "ODM"
                    : "—")}
            </Badge>
            <Badge tone={isSellable ? "green" : "gray"}>
              {isSellable ? "قابل فروش" : "غیرقابل فروش"}
            </Badge>
          </div>

          <div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">
              {bundle.name}
            </h1>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>

          <div className="text-right">
            <span className="ml-1 text-sm text-gray-500">
              قیمت پایه هر عدد:
            </span>
            <strong className="text-lg font-bold text-gray-900">
              {unitPrice != null ? `${formatPrice(unitPrice)} ریال` : "—"}
            </strong>
          </div>

          <div className="flex flex-wrap gap-5 text-sm">
            {/* <div className="flex gap-1.5">
              <span className="text-gray-500">زمان آماده‌سازی:</span>
              <span className="text-gray-900">
                {bundle.unit_packing_time_min != null
                  ? `${bundle.unit_packing_time_min} دقیقه`
                  : "—"}
              </span>
            </div> */}
            <div className="flex gap-1.5">
              <span className="text-gray-500">موجود در انبار:</span>
              <span className="text-gray-900">—</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-lg bg-gray-50 p-3 text-sm">
              <span className="text-gray-500">حداقل سفارش (MOQ):</span>
              <span className="font-bold text-gray-900">
                {moq != null ? `${moq} عدد` : "—"}
              </span>
            </div>
          </div>

          <div className="h-px w-full bg-gray-200" />

          <div className="flex flex-col gap-2">
            <label
              htmlFor="shop-quantity"
              className="text-sm font-medium text-gray-900"
            >
              تعداد سفارش
            </label>
            <Input
              id="shop-quantity"
              type="number"
              dir="ltr"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <span className="text-sm text-gray-500">مجموع قیمت:</span>
            <span className="text-lg font-bold text-gray-900">
              {total != null ? `${formatPrice(total)} ریال` : "—"}
            </span>
          </div>

          <Button
            variant="default"
            disabled={!isSellable || !canView}
            onClick={() =>
              router.push(`/shop/${bundleId}/configure?quantity=${quantity}`)
            }
            className="w-full py-3.5 text-base"
          >
            انتخاب سطح شخصی‌سازی
          </Button>
        </div>

        {/* Gallery */}
        <div className="flex flex-col gap-4 lg:order-1">
          {/* sady: نسبت تصویر 1:1 (مربع) */}
          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-gray-50">
            {bundle.featured_image ? (
              <MediaImage
                src={bundle.featured_image}
                alt={bundle.name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2.5 text-gray-500">
                <ImageIcon className="h-10 w-10" />
                <span>تصویر محصول</span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, index) => {
              const image = bundle.gallery?.[index];
              return (
                <div
                  key={index}
                  className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-gray-50 text-gray-400"
                >
                  {image ? (
                    <MediaImage
                      src={image.url}
                      alt={bundle.name}
                      fill
                      sizes="20vw"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Tabs items={TABS} value={tab} onChange={setTab} />

      {tab === "intro" ? (
        <SectionCard title="معرفی محصول" headerStyle="bar">
          {description ? (
            <>
              <p
                className={cn(
                  "text-justify text-sm leading-8 text-gray-800",
                  !expanded && isLong && "line-clamp-4"
                )}
              >
                {description}
              </p>
              {isLong && (
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  className="mt-2.5 block w-full text-right text-xs text-gray-500 transition-colors hover:text-gray-900"
                >
                  {expanded ? "بستن" : "مشاهده بیشتر ⌄"}
                </button>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-500">توضیحی ثبت نشده است.</p>
          )}
        </SectionCard>
      ) : (
        <SectionCard
          title="اجزای BOM محصول"
          headerStyle="bar"
          contentClassName="p-0"
        >
          <BomTable nodes={bundle.bom ?? []} />
        </SectionCard>
      )}
    </div>
  );
}
