"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Image as ImageIcon, Loader2, Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BundleIdentityHeader } from "@/components/layout/bundle-identity-header";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import {
  canManageProductRecord,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { formatPrice, formatQuantity } from "@/lib/utils";
import { useProduct } from "../hooks/use-products";
import type { Product } from "../types/product.types";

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

// sady: محتوای جزییات کالا با همان مدل/چیدمان صفحه جزییات باندل
export function ProductDetailContent({ product }: { product: Product }) {
  const isPrinted = product.product_type === "printed";
  const minSale = product.sale_price_min ?? product.sale_price;
  const maxSale = product.sale_price_max ?? product.sale_price;
  const hasSalePrice = minSale != null || maxSale != null;

  const salePriceLabel = (() => {
    if (!hasSalePrice) return undefined;
    if (minSale != null && maxSale != null && String(minSale) !== String(maxSale)) {
      return `${formatPrice(minSale)} تا ${formatPrice(maxSale)} ریال`;
    }
    return `${formatPrice(minSale ?? maxSale)} ریال`;
  })();

  const saleDollarMin = product.sale_price_dollar_min ?? product.sale_price_dollar;
  const saleDollarMax = product.sale_price_dollar_max ?? product.sale_price_dollar;
  const saleDollarLabel = (() => {
    if (saleDollarMin == null && saleDollarMax == null) return undefined;
    if (
      saleDollarMin != null &&
      saleDollarMax != null &&
      saleDollarMin !== saleDollarMax
    ) {
      return `${saleDollarMin} تا ${saleDollarMax} دلار`;
    }
    return `${saleDollarMin ?? saleDollarMax} دلار`;
  })();

  const statusLabel = product.is_archived ? "بایگانی‌شده" : "فعال";
  const typeBadgeLabel = product.product_type_label
    ? product.product_type_label
    : isPrinted
      ? "چاپی"
      : "کالای عمومی";

  const galleryImages = [
    ...(product.featured_image
      ? [{ url: product.featured_image, label: "تصویر اصلی" }]
      : []),
    ...(product.gallery ?? []).map((image) => ({
      url: image.url,
      label: "گالری",
    })),
  ];

  const variations = product.variations ?? [];
  const suppliers = product.suppliers ?? [];
  const files = product.files ?? [];
  const descriptions = [
    { label: "توضیحات کوتاه", value: product.short_description },
    { label: "توضیحات بلند", value: product.long_description },
    { label: "اطلاعات انبارداری", value: product.storage_info },
  ].filter((item) => item.value);

  return (
    <div className="w-full space-y-5">
      <BundleIdentityHeader
        name={product.display_name ?? product.name}
        description={product.short_description ?? product.long_description}
        image={product.featured_image}
        badge={
          <div className="flex items-center gap-2">
            <Badge tone={isPrinted ? "blue" : "gray"}>{typeBadgeLabel}</Badge>
            <Badge tone={product.is_archived ? "amber" : "green"}>
              {statusLabel}
            </Badge>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title="نوع کالا" value={typeBadgeLabel} />
        <SummaryCard
          title="دسته‌بندی"
          value={product.category_path ?? product.category?.name ?? "—"}
        />
        <SummaryCard title="قیمت فروش" value={salePriceLabel ?? "—"} />
        <SummaryCard
          title="وضعیت"
          value={
            <span className={product.is_archived ? "text-amber-600" : "text-green-600"}>
              {statusLabel}
            </span>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="اطلاعات پایه">
          <div className="flex flex-col">
            <InfoRow label="نام کالا" value={product.name} />
            {product.display_name && product.display_name !== product.name && (
              <InfoRow label="نام نمایشی" value={product.display_name} />
            )}
            <InfoRow
              label="SKU"
              value={product.sku ? <span dir="ltr">{product.sku}</span> : undefined}
            />
            <InfoRow
              label="کد سپیدار"
              value={
                product.product_sepidar_code ? (
                  <span dir="ltr">{product.product_sepidar_code}</span>
                ) : undefined
              }
            />
            <InfoRow
              label="اسلاگ"
              value={product.slug ? <span dir="ltr">{product.slug}</span> : undefined}
            />
            <InfoRow label="نوع کالا" value={typeBadgeLabel} />
            <InfoRow
              label="دسته‌بندی"
              value={product.category_path ?? product.category?.name}
            />
            {product.brand && <InfoRow label="برند" value={product.brand.name} />}
            {product.color && (
              <InfoRow
                label="رنگ"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-gray-200"
                      style={{ backgroundColor: product.color.hex }}
                    />
                    {product.color.name}
                  </span>
                }
              />
            )}
            {product.unit_of_measure && (
              <InfoRow
                label="واحد اندازه‌گیری"
                value={product.unit_of_measure.symbol || product.unit_of_measure.name}
              />
            )}
            {product.warehouse && (
              <InfoRow label="انبار" value={product.warehouse.name} />
            )}
            <InfoRow label="مالک" value={product.creator?.full_name} />
            <InfoRow label="وضعیت" value={statusLabel} />
            <InfoRow
              label="قابل برندینگ"
              value={product.is_brandable ? "بله" : "خیر"}
            />
            <InfoRow
              label="نیاز به سریال"
              value={product.needs_serial ? "بله" : "خیر"}
            />
            <InfoRow
              label="تاریخ انقضا"
              value={product.has_expiration ? product.expiration_date : undefined}
            />
          </div>
        </SectionCard>

        <SectionCard title="مشخصات">
          <div className="flex flex-col">
            {!isPrinted && (
              <>
                <InfoRow
                  label="وزن"
                  value={
                    product.weight != null
                      ? `${formatQuantity(product.weight)} کیلوگرم`
                      : undefined
                  }
                />
                <InfoRow
                  label="ابعاد (سانتی‌متر)"
                  value={
                    product.length != null ||
                    product.width != null ||
                    product.height != null
                      ? `${formatQuantity(product.length ?? 0)} × ${formatQuantity(product.width ?? 0)} × ${formatQuantity(product.height ?? 0)}`
                      : undefined
                  }
                />
              </>
            )}
            {isPrinted && (
              <>
                <InfoRow label="جنس" value={product.material} />
                <InfoRow
                  label="سایز مشخص"
                  value={product.has_fixed_size ? "بله" : "خیر"}
                />
                {product.has_fixed_size && (
                  <InfoRow
                    label="نوع سایز"
                    value={
                      product.size_type === "boxed"
                        ? "جعبه"
                        : product.size_type === "unboxed"
                          ? "غیر جعبه"
                          : undefined
                    }
                  />
                )}
                {product.has_fixed_size && product.size_type === "boxed" && (
                  <InfoRow
                    label="ابعاد جعبه (سانتی‌متر)"
                    value={`${formatQuantity(product.box_width ?? 0)} × ${formatQuantity(product.box_length ?? 0)} × ${formatQuantity(product.box_height ?? 0)}`}
                  />
                )}
                {product.has_fixed_size && product.size_type === "unboxed" && (
                  <InfoRow
                    label="ابعاد (سانتی‌متر)"
                    value={`${formatQuantity(product.box_width ?? 0)} × ${formatQuantity(product.box_length ?? 0)}`}
                  />
                )}
              </>
            )}
            <InfoRow
              label="قیمت فروش"
              value={salePriceLabel}
            />
            <InfoRow label="قیمت دلاری" value={saleDollarLabel} />
            <InfoRow
              label="کمترین قیمت معتبر"
              value={
                product.lowest_valid_price != null
                  ? `${formatPrice(product.lowest_valid_price)} ریال`
                  : undefined
              }
            />
            <InfoRow
              label="حداقل زمان تامین"
              value={
                product.minimum_lead_time != null
                  ? `${product.minimum_lead_time} روز`
                  : undefined
              }
            />
            <InfoRow label="وضعیت فروش" value={hasSalePrice ? "دارای قیمت" : "بدون قیمت"} />
          </div>
        </SectionCard>
      </div>

      <SectionCard title="تصاویر کالا">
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
                  alt={`${product.name} - ${image.label}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {variations.length > 0 && (
        <SectionCard title="تنوع‌ها">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {variations.map((variation) => (
              <div
                key={variation.id}
                className="rounded-lg border border-gray-200 p-3"
              >
                <p className="text-sm font-medium text-gray-900">
                  {variation.display_name ?? variation.name}
                </p>
                {variation.sku && (
                  <code
                    dir="ltr"
                    className="mt-1 inline-block rounded bg-gray-100 px-1.5 py-0.5 text-xs"
                  >
                    {variation.sku}
                  </code>
                )}
                {variation.color && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-600">
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-gray-200"
                      style={{ backgroundColor: variation.color.hex }}
                    />
                    {variation.color.name}
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard title="فایل‌ها">
        {files.length === 0 ? (
          <p className="text-sm text-gray-500">فایلی ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {files.map((file) => (
              <a
                key={file.id}
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2 text-sm transition-colors hover:border-main-300 hover:bg-main-50"
              >
                <span className="font-medium text-gray-900">
                  {file.title || file.file_name || `فایل #${file.id}`}
                </span>
                <span className="text-xs text-gray-500">مشاهده فایل</span>
              </a>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="تامین‌کنندگان">
        {suppliers.length === 0 ? (
          <p className="text-sm text-gray-500">تامین‌کننده‌ای ثبت نشده است.</p>
        ) : (
          <div className="space-y-2">
            {suppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    {supplier.name ?? `تامین‌کننده #${supplier.id}`}
                  </span>
                  {supplier.is_primary && <Badge tone="blue">اصلی</Badge>}
                  {supplier.inquiries_enabled && (
                    <Badge tone="green">استعلام فعال</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                  {supplier.supplier_sku && (
                    <span dir="ltr">SKU: {supplier.supplier_sku}</span>
                  )}
                  {supplier.last_quoted_price != null && (
                    <span>آخرین قیمت: {formatPrice(supplier.last_quoted_price)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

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
    </div>
  );
}

export function ProductDetail({ productId }: { productId: number }) {
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const { data: product, isLoading } = useProduct(productId);
  const canManage = canManageProductRecord(
    permissions,
    product,
    admin?.id ?? null
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="w-full space-y-5">
      <PageHeader title="جزییات کالا" description="مشاهده اطلاعات کالا">
        {canManage && (
          <Link
            href={`/dashboard/products/${productId}`}
            className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
          >
            <Pencil className="h-4 w-4" />
            ویرایش
          </Link>
        )}
      </PageHeader>
      <ProductDetailContent product={product} />
    </div>
  );
}
