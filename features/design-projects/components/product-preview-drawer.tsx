"use client";

// features/design-projects/components/product-preview-drawer.tsx
import { Loader2 } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { InfoRow } from "@/components/ui/info-row";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import { useProduct } from "@/features/products/hooks/use-products";
import type { Product } from "@/features/products/types/product.types";

function typeLabel(product: Product) {
  if (product.product_type_label) return product.product_type_label;
  return product.product_type === "printed" ? "چاپی" : "کالای عمومی";
}

function dimensions(product: Product) {
  const values = [product.length, product.width, product.height].filter(
    (v): v is number => v != null
  );
  return values.length ? values.join(" × ") : null;
}

/** Read-only product preview opened from a component row's "مشاهده" link. */
export function ProductPreviewDrawer({
  productId,
  onClose,
}: {
  productId: number | null;
  onClose: () => void;
}) {
  const { data: product, isLoading } = useProduct(productId ?? 0);

  const images = product
    ? ([product.featured_image, ...(product.gallery ?? []).map((g) => g.url)].filter(
        Boolean
      ) as string[])
    : [];

  return (
    <Drawer
      open={productId != null}
      onClose={onClose}
      title={product?.display_name ?? product?.name ?? "کالا"}
      size="md"
    >
      {isLoading || !product ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex w-1/3 flex-col gap-3">
              {images.slice(1, 3).map((src, index) => (
                <div
                  key={index}
                  className="relative aspect-square overflow-hidden rounded-lg bg-gray-100"
                >
                  <MediaImage src={src} alt="" fill sizes="120px" className="object-cover" />
                </div>
              ))}
            </div>
            {/* sady: نسبت تصویر 1:1 (مربع) */}
            <div className="relative aspect-square w-2/3 overflow-hidden rounded-lg bg-gray-100">
              {images[0] ? (
                <MediaImage
                  src={images[0]}
                  alt={product.name}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  تصویر کالا
                </div>
              )}
            </div>
          </div>

          <SectionCard title="اطلاعات پایه">
            <div className="flex flex-col">
              <InfoRow label="نوع کالا" value={typeLabel(product)} />
              <InfoRow
                label="کد کالا"
                value={<span dir="ltr">{product.sku}</span>}
              />
              <InfoRow
                label="مدل"
                value={
                  <span dir="ltr">{product.display_name ?? product.name}</span>
                }
              />
              <InfoRow label="برند" value={product.brand?.name} />
              <InfoRow
                label="دسته‌بندی"
                value={product.category_path ?? product.category?.name}
              />
              <InfoRow
                label="تامین‌کننده"
                value={
                  product.suppliers?.find((s) => s.is_primary)?.name ??
                  product.suppliers?.[0]?.name
                }
              />
              <InfoRow
                label="وزن"
                value={
                  product.weight != null ? `${product.weight} کیلوگرم` : undefined
                }
              />
              <InfoRow
                label="واحد سنجش"
                value={product.unit_of_measure?.name}
              />
              <InfoRow label="ابعاد" value={dimensions(product)} />
              <InfoRow label="تاریخ ثبت" value={product.created_at} />
            </div>
          </SectionCard>

          {(product.long_description || product.short_description) && (
            <SectionCard title="معرفی کالا">
              <p className="text-justify text-xs leading-relaxed text-gray-700">
                {product.long_description ?? product.short_description}
              </p>
            </SectionCard>
          )}
        </div>
      )}
    </Drawer>
  );
}
