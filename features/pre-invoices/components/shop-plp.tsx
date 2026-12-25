"use client";

// features/pre-invoices/components/shop-plp.tsx
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Boxes,
  Layers,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/ui/media-image";
import { Select } from "@/components/ui/select";
import {
  useBundleShopFilters,
  useBundles,
} from "@/features/bundles/hooks/use-bundles";
import { cn, formatPrice } from "@/lib/utils";
import type { Bundle } from "@/features/bundles/types/bundle.types";

const PER_PAGE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "ارزان‌ترین به گران‌ترین" },
  { value: "price_desc", label: "گران‌ترین به ارزان‌ترین" },
] as const;

const SELLABLE_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "1", label: "قابل فروش" },
  { value: "0", label: "غیرقابل فروش" },
] as const;

const TYPE_OPTIONS = [
  { value: "all", label: "همه" },
  { value: "odm", label: "ODM" },
  { value: "oem", label: "OEM" },
] as const;

// sady: فیلترهای تک‌انتخابی به‌صورت منوی کشویی
function FilterSelect({
  label,
  instanceId,
  options,
  value,
  onChange,
}: {
  label: string;
  instanceId: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-gray-900">{label}</p>
      <Select
        instanceId={instanceId}
        options={[...options]}
        value={options.find((option) => option.value === value) ?? null}
        onChange={(option) =>
          onChange(String(option?.value ?? options[0]?.value ?? ""))
        }
        noOptionsMessage="نتیجه‌ای یافت نشد"
      />
    </div>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-gray-900">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

export function ShopPlp() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search")?.trim() || undefined;
  const categoryParam = searchParams.get("category");
  const sortParam = searchParams.get("sort") || "newest";
  const sellableParam = searchParams.get("sellable") ?? "";
  const typeParam = searchParams.get("type") ?? "";
  const tagParam = searchParams.get("tag");
  const badgeParam = searchParams.get("badge");

  const categoryId = categoryParam ? Number(categoryParam) : undefined;
  const tagId = tagParam ? Number(tagParam) : undefined;
  const badgeId = badgeParam ? Number(badgeParam) : undefined;
  const isSellable =
    sellableParam === "1" ? true : sellableParam === "0" ? false : undefined;
  const bundleType =
    typeParam === "odm" || typeParam === "oem" ? typeParam : undefined;
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "oldest"
      ? sortParam
      : "newest";

  const filterKey = [
    search ?? "",
    categoryParam ?? "",
    sortParam,
    sellableParam,
    typeParam,
    tagParam ?? "",
    badgeParam ?? "",
  ].join("|");

  // Page is tied to the current filters so any filter change resets to page 1
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  const goToPage = (next: number) => setPaging({ key: filterKey, page: next });

  const { data: filters } = useBundleShopFilters();
  const categories = filters?.categories ?? [];
  const tags = filters?.tags ?? [];
  const badges = filters?.badges ?? [];
  // sady: نمایش ۶ مورد اول برچسب/نشان و دکمه «بیشتر» در صورت وجود موارد بیشتر
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const visibleTags = showAllTags ? tags : tags.slice(0, 6);
  const visibleBadges = showAllBadges ? badges : badges.slice(0, 6);

  const { data, isLoading } = useBundles({
    page,
    per_page: PER_PAGE,
    search,
    bundle_category_id: categoryId,
    bundle_type: bundleType,
    is_sellable: isSellable,
    bundle_tag_id: tagId,
    bundle_badge_id: badgeId,
    sort,
  });

  const bundles = data?.data ?? [];
  const meta = data?.meta;
  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const updateParam = (key: string, value?: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value == null || value === "") params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const toggleParam = (key: string, value: number) => {
    const current = searchParams.get(key);
    updateParam(key, current === String(value) ? null : String(value));
  };

  const hasActiveFilters = Boolean(
    categoryParam ||
      (sortParam && sortParam !== "newest") ||
      sellableParam ||
      typeParam ||
      tagParam ||
      badgeParam
  );

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const query = params.toString();
    router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="فروشگاه"
        description={
          search ? `نتایج جست‌وجو برای «${search}»` : "انتخاب محصول برای ساخت پیش‌فاکتور"
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[240px_1fr]">
        {/* sady: سایدبار فیلترها در سمت راست */}
        <aside className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 lg:sticky lg:top-4">
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-900">
              <SlidersHorizontal className="h-4 w-4" />
              فیلترها
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[11px] text-gray-500 transition-colors hover:text-red-600"
              >
                <RotateCcw className="h-3 w-3" />
                پاک کردن
              </button>
            )}
          </div>

          <FilterSelect
            label="مرتب‌سازی قیمت"
            instanceId="shop-sort"
            options={SORT_OPTIONS}
            value={sortParam}
            onChange={(value) =>
              updateParam("sort", value === "newest" ? null : value)
            }
          />

          <FilterSelect
            label="وضعیت فروش"
            instanceId="shop-sellable"
            options={SELLABLE_OPTIONS}
            value={sellableParam || "all"}
            onChange={(value) =>
              updateParam("sellable", value === "all" ? null : value)
            }
          />

          <FilterSelect
            label="نوع محصول"
            instanceId="shop-type"
            options={TYPE_OPTIONS}
            value={typeParam || "all"}
            onChange={(value) =>
              updateParam("type", value === "all" ? null : value)
            }
          />

          {tags.length > 0 && (
            <FilterGroup title="برچسب‌ها">
              <div className="flex flex-wrap gap-1.5">
                {visibleTags.map((tag) => {
                  const active = tagId === tag.id;
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleParam("tag", tag.id)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                        active
                          ? "border-main-600 bg-main-50 font-semibold text-main-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      )}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
              {tags.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags((value) => !value)}
                  className="text-[11px] font-medium text-main-600 hover:underline"
                >
                  {showAllTags ? "کمتر" : `بیشتر (+${tags.length - 6})`}
                </button>
              )}
            </FilterGroup>
          )}

          {badges.length > 0 && (
            <FilterGroup title="نشان‌ها">
              <div className="flex flex-wrap gap-1.5">
                {visibleBadges.map((badge) => {
                  const active = badgeId === badge.id;
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      onClick={() => toggleParam("badge", badge.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                        active
                          ? "border-main-600 bg-main-50 font-semibold text-main-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      )}
                    >
                      {badge.color && (
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: badge.color }}
                        />
                      )}
                      {badge.name}
                    </button>
                  );
                })}
              </div>
              {badges.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllBadges((value) => !value)}
                  className="text-[11px] font-medium text-main-600 hover:underline"
                >
                  {showAllBadges ? "کمتر" : `بیشتر (+${badges.length - 6})`}
                </button>
              )}
            </FilterGroup>
          )}
        </aside>

        <div className="min-w-0 space-y-6">
          {selectedCategory && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs">
              <span className="text-gray-600">
                دسته‌بندی:{" "}
                <span className="font-semibold text-gray-900">
                  {selectedCategory.name}
                </span>
              </span>
              <button
                type="button"
                onClick={() => updateParam("category", null)}
                className="text-gray-400 transition-colors hover:text-red-600"
              >
                حذف فیلتر
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-main-500" />
            </div>
          ) : bundles.length === 0 ? (
            <p className="rounded-lg bg-white px-4 py-10 text-center text-sm text-gray-500">
              محصولی یافت نشد.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {bundles.map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} />
              ))}
            </div>
          )}

          {lastPage > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-xs text-gray-600">
              <span>
                صفحه{" "}
                <span className="font-medium text-gray-900">{currentPage}</span>{" "}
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
      </div>
    </div>
  );
}

function BundleCard({ bundle }: { bundle: Bundle }) {
  const isSellable = bundle.is_sellable === true;
  const price = bundle.bundle_price ?? bundle.price;
  const description =
    bundle.sale_description ??
    bundle.short_description ??
    bundle.site_description ??
    null;
  const moq = bundle.minimum_order_quantity ?? bundle.moq?.level_one ?? null;
  const typeLabel =
    bundle.bundle_type_label ??
    (bundle.bundle_type === "oem"
      ? "OEM"
      : bundle.bundle_type === "odm"
        ? "ODM"
        : null);
  const tags = bundle.tags ?? [];
  const badges = bundle.badges ?? [];

  const body = (
    <>
      {/* sady: تصویر مربع + نشان‌ها و وضعیت فروش */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        {bundle.featured_image ? (
          <MediaImage
            src={bundle.featured_image}
            alt={bundle.name}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <Boxes className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {badges.map((badge) => (
              <span
                key={badge.id}
                className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white shadow-sm"
                style={{ backgroundColor: badge.color || "#0f172a" }}
              >
                {badge.name}
              </span>
            ))}
          </div>
          <Badge tone={isSellable ? "green" : "gray"}>
            {isSellable ? "قابل فروش" : "غیرقابل فروش"}
          </Badge>
        </div>
        {typeLabel && (
          <Badge tone="blue" className="absolute bottom-2 right-2">
            {typeLabel}
          </Badge>
        )}
      </div>

      {/* sady: جزییات محصول در کارت */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="truncate font-semibold text-gray-900">{bundle.name}</p>
          {bundle.bundle_category?.name && (
            <p className="text-[11px] text-gray-500">
              {bundle.bundle_category.name}
            </p>
          )}
          {description && (
            <p className="line-clamp-2 text-xs leading-6 text-gray-500">
              {description}
            </p>
          )}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[11px] text-gray-500">
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" />
            {bundle.products_count ?? 0} جزء
          </span>
          {moq != null && (
            <span className="whitespace-nowrap">حداقل سفارش: {moq} عدد</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-gray-900">
            {price != null ? `${formatPrice(price)} ریال` : "قیمت ثبت نشده"}
          </p>
          {isSellable && (
            <span className="whitespace-nowrap text-xs font-medium text-main-600">
              مشاهده جزییات
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (!isSellable) {
    return (
      <div
        aria-disabled="true"
        className="flex h-full cursor-not-allowed flex-col overflow-hidden rounded-xl border border-gray-200 bg-white opacity-60"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/shop/${bundle.id}`}
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition",
        "hover:border-main-400 hover:shadow-sm"
      )}
    >
      {body}
    </Link>
  );
}
