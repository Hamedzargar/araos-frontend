"use client";

import { Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";

export interface ProductSpecsCardProduct {
  name?: string | null;
  display_name?: string | null;
  sku?: string | null;
  category?: { id: number; name: string } | null;
  category_path?: string | null;
  featured_image?: string | null;
  image?: string | null;
}

interface ProductSpecsCardProps {
  product?: ProductSpecsCardProduct | null;
  onDetailsClick?: () => void;
}

/**
 * Product identity-card summary shared by inquiry, supply-order and delivery
 * screens (مشخصات کالا). Light gray container: title + details button on top,
 * image and name/SKU/category below.
 */
export function ProductSpecsCard({
  product,
  onDetailsClick,
}: ProductSpecsCardProps) {
  const name = product?.display_name ?? product?.name ?? "—";
  const image = product?.featured_image ?? product?.image ?? null;
  const categoryPath =
    product?.category_path || product?.category?.name || "—";

  return (
    <div className="flex w-full flex-col gap-4 rounded-xl bg-gray-50 p-4">
      <div className="flex w-full items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-gray-800">
          مشخصات کالا (خوانده‌شده از شناسنامه محصول)
        </h2>
        {onDetailsClick && (
          <Button
            type="button"
            variant="ghost"
            className="border border-zinc-900 bg-white text-zinc-900"
            onClick={onDetailsClick}
          >
            جزییات بیشتر
          </Button>
        )}
      </div>
      <div className="flex gap-4">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
          {image ? (
            <MediaImage
              src={image}
              alt={name}
              fill
              sizes="128px"
              className="object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-gray-400" />
          )}
        </div>
        <div className="flex flex-col items-start justify-center gap-4">
          <p className="text-lg font-bold text-gray-900">{name}</p>
          <p className="text-sm text-gray-500">کد کالا: {product?.sku ?? "—"}</p>
          <p className="text-sm text-gray-500">دسته‌بندی: {categoryPath}</p>
        </div>
      </div>
    </div>
  );
}
