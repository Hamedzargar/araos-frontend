"use client";

import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Drawer } from "@/components/ui/drawer";
import type { Product } from "@/features/products/types/product.types";

interface ProductDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
}

function hasValue(value: unknown) {
  return value != null && value !== "";
}

function DetailRow({ label, value }: { label: string; value: unknown }) {
  const present = hasValue(value);
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-2.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={cn("text-sm font-medium", present ? "text-gray-900" : "text-gray-400")}>
        {present ? String(value) : "ندارد"}
      </span>
    </div>
  );
}

/** جزییات کالا — right-side drawer with the product identity-card fields. */
export function ProductDetailsDrawer({ open, onClose, product }: ProductDetailsDrawerProps) {
  const mainSupplier = product?.suppliers?.find((s) => s.is_primary);
  const variation = product?.variations?.[0];
  const color = variation?.color?.name ?? product?.color?.name;
  const hasIntro =
    hasValue(product?.short_description) || hasValue(product?.long_description);
  const hasImage =
    hasValue(product?.featured_image) || (product?.gallery?.length ?? 0) > 0;

  return (
    <Drawer open={open} onClose={onClose} title="جزییات کالا" size="lg">
      <div className="space-y-4">
        <div className="flex w-full items-center justify-center rounded-xl border border-dashed border-gray-300 py-10">
          {product?.featured_image ? (
            <img
              src={product.featured_image}
              alt={product.name}
              className="h-24 w-24 rounded-lg object-cover"
            />
          ) : (
            <ImageIcon className="h-10 w-10 text-gray-300" />
          )}
        </div>

        <div className="rounded-xl border border-gray-200">
          <DetailRow label="نام کالا" value={product?.display_name ?? product?.name} />
          <DetailRow label="نامک (Slug)" value={product?.slug} />
          <DetailRow label="کد کالا (SKU)" value={product?.sku} />
          <DetailRow label="مدل" value={variation?.name} />
          <DetailRow label="رنگ" value={color} />
          <DetailRow label="دسته‌بندی" value={product?.category_path || product?.category?.name} />
          <DetailRow label="برند" value={product?.brand?.name} />
          <DetailRow label="تامین‌کننده اصلی" value={mainSupplier?.name} />
          <DetailRow label="معرفی کالا" value={hasIntro ? "دارد" : "ندارد"} />
          <DetailRow label="تصویر" value={hasImage ? "دارد" : "ندارد"} />
          <DetailRow label="طول" value={product?.length} />
          <DetailRow label="عرض" value={product?.width} />
          <DetailRow label="ارتفاع" value={product?.height} />
          <DetailRow label="واحد سنجش" value={product?.unit_of_measure?.name} />
        </div>
      </div>
    </Drawer>
  );
}