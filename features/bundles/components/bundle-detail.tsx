"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, Loader2, Pencil } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import {
  canManageBundleRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { formatPrice, formatQuantity } from "@/lib/utils";
import { getApiErrorCode } from "@/lib/api-error";
import { BUNDLE_QUERY_KEYS, useBundle, useBundleMutations } from "../hooks/use-bundles";
import {
  formatBundleLeadTime,
  type BomItem,
  type Bundle,
  type BundlePricingNode,
} from "../types/bundle.types";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

function typeLabel(p?: { product_type?: string | null } | null | undefined) {
  return p?.product_type === "printed" ? "چاپی" : "کالای عمومی";
}

function countBomItems(items: BomItem[]): number {
  return items.reduce(
    (total, item) => total + 1 + countBomItems(item.children ?? []),
    0
  );
}

/**
 * sady: نگاشت قیمت فروش (ریال) هر کالای BOM از bundle.nodes.
 * اولویت با id ردیف BOM است و در نبود آن با product_id پیدا می‌شود.
 */
function buildSalePriceLookup(nodes?: BundlePricingNode[]) {
  const byId = new Map<number, number | null>();
  const byProduct = new Map<number, number | null>();

  for (const node of nodes ?? []) {
    if (node.type !== "bom") continue;
    const rial = node.sale_price?.rial ?? null;
    byId.set(node.id, rial);
    if (!byProduct.has(node.product_id) || byProduct.get(node.product_id) == null) {
      byProduct.set(node.product_id, rial);
    }
  }

  return (item: BomItem) => {
    if (item.id != null && byId.has(item.id)) {
      return byId.get(item.id) ?? null;
    }
    return byProduct.get(item.product_id) ?? null;
  };
}

function SummaryCard({
  title,
  value,
}: {
  title: string;
  value: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs text-gray-500">{title}</p>
      <div className="mt-1.5 text-base font-bold text-gray-900">{value}</div>
    </div>
  );
}

function ReadOnlyBom({
  item,
  depth,
  salePrice,
  lookup,
}: {
  item: BomItem;
  depth: number;
  salePrice: number | null;
  lookup: (item: BomItem) => number | null;
}) {
  const name = item.product?.name ?? `کالا #${item.product_id}`;
  const unit =
    item.uom ??
    item.product?.unit_of_measure?.symbol ??
    item.product?.unit_of_measure?.name ??
    "";

  return (
    <div>
      <div
        className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2"
        style={{ marginRight: depth * 16 }}
      >
        {/* sady: عکس کوچک مربعی کالا کنار هر ردیف BOM */}
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-50 text-gray-400">
          {item.product?.featured_image ? (
            <MediaImage
              src={item.product.featured_image}
              alt={name}
              fill
              sizes="40px"
              className="object-cover"
            />
          ) : (
            <ImageIcon className="h-4 w-4" />
          )}
        </div>

        <span className="inline-flex rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
          {typeLabel(item.product)}
        </span>
        <span className="text-sm font-medium text-gray-900">{name}</span>
        {/* sady: حذف صفرهای اعشاری اضافی تعداد */}
        <span className="text-[11px] text-gray-500">
          {formatQuantity(item.quantity)} {unit}
        </span>
        {item.is_changeable && (
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
            قابل تغییر: {item.change_type === "alternative" ? "جایگزین" : "اختصاصی"}
          </span>
        )}
        {item.alternatives && item.alternatives.length > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
            جایگزین: {item.alternatives.length}
          </span>
        )}

        {/* sady: قیمت فروش کالا به ریال (نه قیمت تامین) */}
        <span className="mr-auto whitespace-nowrap text-xs font-semibold text-gray-900">
          {salePrice != null ? `${formatPrice(salePrice)} ریال` : "—"}
        </span>
      </div>
      {(item.children ?? []).map((child) => (
        <div key={child.id ?? child.product_id} className="mt-2">
          <ReadOnlyBom
            item={child}
            depth={depth + 1}
            salePrice={lookup(child)}
            lookup={lookup}
          />
        </div>
      ))}
    </div>
  );
}

export function BundleDetailContent({ bundle }: { bundle: Bundle }) {
  // sady: نمایش اولیه ۷ ردیف تاریخچه قیمت و دکمه «بیشتر» برای بقیه
  const [showAllPriceHistory, setShowAllPriceHistory] = useState(false);
  const isSellable = bundle.is_sellable === true;
  const moq = bundle.minimum_order_quantity ?? bundle.moq?.level_one ?? null;
  const bomCount = bundle.products_count ?? countBomItems(bundle.bom ?? []);
  // sady: هر سطح MOQ در یک خط جدا نمایش داده می‌شود
  const moqLevels = bundle.moq
    ? [
        `سطح ۱: ${bundle.moq.level_one}`,
        `سطح ۲: ${bundle.moq.level_two}`,
        `سطح ۳: ${bundle.moq.level_three}`,
      ]
    : [];

  // sady: قیمت فروش هر کالای BOM از nodes (sale_price.rial)
  const salePriceLookup = buildSalePriceLookup(bundle.nodes);

  const statusLabel = bundle.is_archived ? "بایگانی‌شده" : "فعال";
  // sady: فقط ردیف‌های دارای قیمت نهایی در تاریخچه نمایش داده شوند
  const priceHistory = (bundle.price_history ?? []).filter(
    (entry) => entry.price != null
  );

  // sady: فقط توضیحات سایت و فروش (short_description و long_description حذف شدند)
  const descriptions = [
    { label: "توضیحات سایت", value: bundle.site_description },
    { label: "توضیحات فروش", value: bundle.sale_description },
  ].filter((item) => item.value);

  // sady: تصاویر بریف و وضعیت وجود بریف برای باکس جداگانه
  const briefImages = (bundle.brief_gallery ?? []).map((image) => image.url);
  const hasBrief = Boolean(bundle.brief_description) || briefImages.length > 0;

  const galleryImages = [
    ...(bundle.featured_image
      ? [{ url: bundle.featured_image, label: "تصویر اصلی" }]
      : []),
    ...(bundle.gallery ?? []).map((image) => ({
      url: image.url,
      label: "گالری",
    })),
  ];

  return (
    <div className="w-full space-y-5">
      <BundleIdentityHeader
        name={bundle.name}
        description={
          bundle.site_description ?? bundle.sale_description ?? bundle.brief_description
        }
        image={bundle.featured_image}
        badge={
          <Badge tone={isSellable ? "green" : "gray"}>
            {isSellable ? "قابل فروش" : "غیرقابل فروش"}
          </Badge>
        }
      />

      {/* sady: کارت‌های خلاصه — قیمت اصلی از قیمت فروشگاه (bundle_price) خوانده می‌شود */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="قیمت فروشگاه"
          value={
            bundle.bundle_price != null
              ? `${formatPrice(bundle.bundle_price)} ریال`
              : "—"
          }
        />
        <SummaryCard title="تعداد اجزای BOM" value={`${bomCount} قلم`} />
        <SummaryCard
          title="حداقل سفارش (MOQ)"
          value={moq != null ? `${moq} عدد` : "—"}
        />
        <SummaryCard
          title="وضعیت فروش"
          value={
            <span className={isSellable ? "text-green-600" : "text-red-600"}>
              {isSellable ? "قابل فروش" : "غیرقابل فروش"}
            </span>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* sady: اطلاعات پایه محصول */}
        <SectionCard title="اطلاعات پایه">
          <div className="flex flex-col">
            <InfoRow label="نام محصول" value={bundle.name} />
            <InfoRow
              label="اسلاگ"
              value={bundle.slug ? <span dir="ltr">{bundle.slug}</span> : undefined}
            />
            <InfoRow
              label="کد سپیدار"
              value={
                bundle.bundle_sepidar_code ? (
                  <span dir="ltr">{bundle.bundle_sepidar_code}</span>
                ) : undefined
              }
            />
            <InfoRow label="دسته‌بندی" value={bundle.bundle_category?.name} />
            <InfoRow
              label="نوع محصول"
              value={
                bundle.bundle_type_label ??
                (bundle.bundle_type === "oem"
                  ? "OEM"
                  : bundle.bundle_type === "odm"
                    ? "ODM"
                    : undefined)
              }
            />
            <InfoRow
              label="حداقل سفارش (MOQ)"
              value={moq != null ? `${moq} عدد` : undefined}
            />
            <InfoRow
              label="سطوح MOQ"
              value={
                moqLevels.length > 0 ? (
                  <span className="flex flex-col items-end gap-0.5">
                    {moqLevels.map((level) => (
                      <span key={level}>{level}</span>
                    ))}
                  </span>
                ) : undefined
              }
            />
            {/* sady: نمایش «زمان بسته‌بندی» در جزییات محصول خاموش شد */}
            {/* <InfoRow
              label="زمان بسته‌بندی"
              value={
                bundle.unit_packing_time_min != null
                  ? `${bundle.unit_packing_time_min} دقیقه`
                  : undefined
              }
            /> */}
            <InfoRow
              label="زمان تامین"
              value={
                formatBundleLeadTime(
                  bundle.lead_time_normal,
                  bundle.lead_time_vip
                ) ?? undefined
              }
            />
            <InfoRow label="وضعیت" value={statusLabel} />
            <InfoRow
              label="برچسب‌ها"
              value={
                bundle.tags?.length ? (
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {bundle.tags.map((tag) => (
                      <Badge key={tag.id} tone="gray">
                        {tag.name}
                      </Badge>
                    ))}
                  </span>
                ) : undefined
              }
            />
            <InfoRow
              label="نشان‌ها"
              value={
                bundle.badges?.length ? (
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {bundle.badges.map((badge) => (
                      <Badge key={badge.id} tone="blue">
                        {badge.name}
                      </Badge>
                    ))}
                  </span>
                ) : undefined
              }
            />
          </div>
        </SectionCard>

        {/* sady: قیمت‌گذاری — فقط قیمت‌های فروش به ریال (بدون قیمت تامین و حاشیه سود) */}
        <SectionCard title="قیمت‌گذاری">
          <div className="flex flex-col">
            <InfoRow
              label="قیمت فروش اقلام"
              value={
                bundle.sale_price != null
                  ? `${formatPrice(bundle.sale_price)} ریال`
                  : undefined
              }
            />
            <InfoRow
              label="قیمت فروشگاه (نهایی)"
              value={
                bundle.bundle_price != null
                  ? `${formatPrice(bundle.bundle_price)} ریال`
                  : undefined
              }
            />
            <InfoRow
              label="درصد هزینه عملیات"
              value={bundle.extra_fees != null ? `${bundle.extra_fees}٪` : undefined}
            />
            <InfoRow label="آخرین محاسبه قیمت" value={bundle.price_computed_at} />
          </div>
        </SectionCard>
      </div>

      {/* sady: تصاویر محصول بالای ساختار BOM */}
      <SectionCard title="تصاویر محصول">
        {galleryImages.length === 0 ? (
          <p className="text-sm text-gray-500">تصویری ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
            {galleryImages.map((image, index) => (
              <div
                key={`${image.url}-${index}`}
                className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
              >
                <MediaImage
                  src={image.url}
                  alt={`${bundle.name} - ${image.label}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* sady: ساختار BOM زیر تصاویر محصول */}
      <SectionCard title="ساختار BOM">
        {!bundle.bom?.length ? (
          <p className="text-sm text-gray-500">هیچ جزء BOM ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {bundle.bom.map((item) => (
              <ReadOnlyBom
                key={item.id ?? item.product_id}
                item={item}
                depth={0}
                salePrice={salePriceLookup(item)}
                lookup={salePriceLookup}
              />
            ))}
          </div>
        )}
      </SectionCard>

      {/* sady: توضیحات متنی محصول */}
      <SectionCard title="توضیحات">
        {descriptions.length === 0 ? (
          <p className="text-sm text-gray-500">توضیحی ثبت نشده است.</p>
        ) : (
          <div className="space-y-4">
            {descriptions.map((item) => (
              <div
                key={item.label}
                className="border-b border-gray-100 pb-3 last:border-0 last:pb-0"
              >
                <p className="mb-1 text-xs text-gray-500">{item.label}</p>
                <p className="text-justify text-sm leading-7 text-gray-800">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* sady: باکس جداگانه بریف — اول عکس‌ها بعد متن */}
      <SectionCard title="بریف">
        {!hasBrief ? (
          <p className="text-sm text-gray-500">بریفی ثبت نشده است.</p>
        ) : (
          <div className="space-y-4">
            {briefImages.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
                {briefImages.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <MediaImage
                      src={url}
                      alt={`${bundle.name} - بریف`}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
            {bundle.brief_description && (
              <div>
                {/* sady: عنوان «توضیحات» بالای متن بریف */}
                <p className="mb-1 text-xs text-gray-500">توضیحات</p>
                <p className="text-justify text-sm leading-7 text-gray-800">
                  {bundle.brief_description}
                </p>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* sady: باکس جداگانه برندینگ — اول عکس mockup بعد متن */}
      <SectionCard title="برندینگ">
        {!bundle.brandings?.length ? (
          <p className="text-sm text-gray-500">هیچ برندینگی ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bundle.brandings.map((branding) => (
              <div
                key={branding.id ?? branding.product_id}
                className="rounded-lg border border-gray-200 p-3"
              >
                <div className="relative mb-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-gray-400">
                  {/* sady: تصویر محصول (نه موکاپ) در کارت برندینگ */}
                  {branding.product?.featured_image ? (
                    <MediaImage
                      src={branding.product.featured_image}
                      alt={branding.product?.name ?? "برندینگ"}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6" />
                  )}
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-gray-900">
                    {branding.product?.name ?? `کالا #${branding.product_id}`}
                  </p>
                  {branding.width != null && branding.height != null && (
                    <p className="text-xs text-gray-500">
                      {formatQuantity(branding.width)} ×{" "}
                      {formatQuantity(branding.height)} سانتی‌متر
                    </p>
                  )}
                  {branding.description && (
                    <p className="text-xs leading-6 text-gray-600">
                      {branding.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* sady: تاریخچه قیمت */}
      <SectionCard title="تاریخچه قیمت">
        {!priceHistory.length ? (
          <p className="text-sm text-gray-500">تاریخچه‌ای ثبت نشده است.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="whitespace-nowrap p-3 text-right font-bold text-gray-900">
                      قیمت
                    </th>
                    <th className="whitespace-nowrap p-3 text-right font-bold text-gray-900">
                      تاریخ
                    </th>
                  </tr>
                </thead>
                <tbody className="text-gray-600">
                  {(showAllPriceHistory
                    ? priceHistory
                    : priceHistory.slice(0, 7)
                  ).map((entry, index) => (
                    <tr
                      key={entry.id ?? index}
                      className="border-b border-gray-100 last:border-0"
                    >
                      {/* sady: قیمت null به‌جای 0 باید — نمایش داده شود */}
                      <td className="p-3 font-medium text-gray-900">
                        {entry.price != null
                          ? `${formatPrice(entry.price)} ریال`
                          : "—"}
                      </td>
                      <td className="p-3">{entry.created_at || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* sady: دکمه بیشتر/کمتر برای باز و بسته کردن تاریخچه قیمت */}
            {priceHistory.length > 7 && (
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllPriceHistory((v) => !v)}
                  className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  {showAllPriceHistory ? "کمتر" : "بیشتر"}
                </button>
              </div>
            )}
          </>
        )}
      </SectionCard>
    </div>
  );
}

export function BundleDetail({ bundleId }: { bundleId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // sady: دکمه محاسبه مجدد حذف شد؛ فقط حذف محصول از mutations استفاده می‌شود
  const { deleteBundle } = useBundleMutations();
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: bundle, isLoading } = useBundle(bundleId);
  const canManage = canManageBundleRecord(
    permissions,
    bundle,
    admin?.id ?? null
  );
  const isSuperAdmin = permissions?.is_super_admin ?? false;

  const handleDelete = () => {
    if (!isSuperAdmin || !bundle?.is_archived) return;
    if (confirm("آیا از حذف این محصول اطمینان دارید؟")) {
      deleteBundle.mutate(bundleId, {
        onSuccess: () => {
          toast.success("محصول حذف شد");
          queryClient.invalidateQueries({ queryKey: BUNDLE_QUERY_KEYS.all });
          router.push("/dashboard/bundles");
        },
        onError: (e) => {
          if (getApiErrorCode(e) === "bundle_not_archived") {
            toast.error("ابتدا محصول را بایگانی کنید.");
            return;
          }
          toast.error(getErrorMessage(e));
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  return (
    <div className="w-full space-y-5">
      <PageHeader title="جزییات محصول" description="مشاهده جزییات محصول و قیمت‌گذاری">
        {canManage && (
          <>
            <Link
              href={`/dashboard/bundles/${bundleId}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
            >
              <Pencil className="h-4 w-4" />
              ویرایش
            </Link>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={!bundle.is_archived}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                حذف
              </button>
            )}
          </>
        )}
      </PageHeader>

      <BundleDetailContent bundle={bundle} />
    </div>
  );
}
