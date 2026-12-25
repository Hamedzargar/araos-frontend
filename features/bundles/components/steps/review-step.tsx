"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { UseFormReturn } from "react-hook-form";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { BomItem } from "../../types/bundle.types";

interface ReviewStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  categories: { value: number; label: string; depth?: number }[];
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b border-gray-100 py-2 text-sm last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}

function flatProducts(bom: BomItem[]): BomItem[] {
  return bom.flatMap((n) => [n, ...flatProducts(n.children ?? [])]);
}

export function ReviewStep({ formMethods, categories }: ReviewStepProps) {
  const [tab, setTab] = useState<"data" | "products">("data");
  const v = formMethods.watch();
  const products = flatProducts(v.bom ?? []);
  const categoryLabel = categories.find((c) => c.value === v.bundle_category_id)?.label;

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200">
        {(
          [
            { key: "data", label: "داده‌ها" },
            { key: "products", label: "کالاها" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              tab === t.key
                ? "border-main-600 text-main-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "data" ? (
        <div className="rounded-xl border border-gray-200 p-5">
          <Row label="نام محصول" value={v.name} />
          <Row label="اسلاگ" value={v.slug} />
          <Row label="کد سپیدار" value={v.bundle_sepidar_code} />
          <Row label="دسته‌بندی" value={categoryLabel} />
          <Row label="نوع محصول" value={v.bundle_type === "odm" ? "ODM" : "OEM"} />
          <Row label="MOQ" value={v.minimum_order_quantity} />
          <Row label="سطح‌های MOQ" value={`۱:${v.moq?.level_one} · ۲:${v.moq?.level_two} · ۳:${v.moq?.level_three}`} />
          <Row label="توضیحات سایت" value={v.site_description?.slice(0, 60)} />
          <Row label="توضیحات فروش" value={v.sale_description?.slice(0, 60)} />
          <Row label="بریف" value={v.brief_description?.slice(0, 60)} />
          <Row
            label="برندینگ"
            value={
              v.brandings?.length
                ? v.brandings.map((b) => (
                    <span key={b.id ?? b.product_id} className="block">
                      {b.product?.name ?? `کالا #${b.product_id}`}
                    </span>
                  ))
                : undefined
            }
          />
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 p-5">
          {products.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">هیچ کالایی در BOM نیست.</p>
          ) : (
            <ul className="space-y-2">
              {products.map((p, i) => (
                <li key={p.id ?? i} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">
                    {p.product?.name ?? `کالا #${p.product_id}`}
                  </span>
                  <span className="text-gray-500">
                    {p.quantity} {p.uom ?? ""}
                    {p.is_changeable ? " · قابل تغییر" : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}