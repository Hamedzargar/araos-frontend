"use client";

import { Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/features/products/types/product.types";

interface ProductSpecsCardProps {
  product: Product | null;
  onDetailsClick: () => void;
}

/**
 * Product identity-card summary shared by the inquiry detail page and every
 * step page (مشخصات کالا). Light gray container, space-between flex row:
 * text column (name / SKU / category) on the right, "جزییات بیشتر" button +
 * image placeholder on the left.
 */
export function ProductSpecsCard({ product, onDetailsClick }: ProductSpecsCardProps) {
  const categoryPath =
    product?.category_path || product?.category?.name || "—";

  return (
    <div className="flex-col w-full items-center justify-between gap-4 rounded-xl bg-gray-50 p-4">
      <div className="flex w full justify-between">
        <h2 className="text-lg font-bold text-gray-800 mb-6">مشخصات کالا (خوانده‌شده از شناسنامه محصول)</h2>
        <Button
          type="button"
          variant="ghost"
          className="border border-zinc-900 bg-white text-zinc-900"
          onClick={onDetailsClick}
        >
          جزییات بیشتر
        </Button>
      </div>
      <div className="flex gap-4">
        <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-gray-100">
          {product?.featured_image ? (
            <img
              src={product.featured_image}
              alt={product.name}
              className="h-32 w-32 rounded-lg object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-gray-400" />
          )}
        </div>
        <div className="flex flex-col items-start gap-4 justify-center">
          <p className="text-lg font-bold text-gray-900">
            {product?.display_name ?? product?.name ?? "—"}
          </p>
          <p className="text-sm text-gray-500">کد کالا: {product?.sku ?? "—"}</p>
          <p className="text-sm text-gray-500">دسته‌بندی: {categoryPath}</p>
        </div>
      </div>
    </div>
  );
}