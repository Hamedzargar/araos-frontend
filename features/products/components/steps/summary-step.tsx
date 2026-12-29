"use client";

import { UseFormReturn } from "react-hook-form";
import { ProductFormValues, WEIGHT_UNITS } from "../../schemas/product.schema";
import { ProductCategorySelectOption } from "../../types/product.types";
import type { ColorSelectOption } from "@/features/colors/types";

interface SummaryStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
  categories: ProductCategorySelectOption[];
  brands: ProductCategorySelectOption[];
  unitOfMeasures: ProductCategorySelectOption[];
  colors: ColorSelectOption[];
  depotWarehouses: ProductCategorySelectOption[];
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b border-gray-100 py-2 text-sm last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}

export function SummaryStep({
  formMethods,
  categories,
  brands,
  unitOfMeasures,
  colors,
  depotWarehouses,
}: SummaryStepProps) {
  const v = formMethods.watch();
  const isPrinted = v.product_type === "printed";
  const weightUnitLabel = WEIGHT_UNITS.find((u) => u.value === v.weight_unit)?.label ?? v.weight_unit;
  const categoryLabel = categories.find((c) => c.value === v.category_id)?.label;
  const brandLabel = brands.find((b) => b.value === v.brand_id)?.label;
  const uomLabel = unitOfMeasures.find((u) => u.value === v.unit_of_measure_id)?.label;
  const warehouseLabel = v.warehouse_id
    ? depotWarehouses.find((w) => w.value === v.warehouse_id)?.label ?? "—"
    : "انبار اصلی (پیش‌فرض)";
  const colorLabel = (colorId?: number) =>
    colors.find((c) => c.value === colorId)?.label ?? "—";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 p-5">
        <h3 className="mb-3 text-base font-semibold text-gray-900">
          مرور اطلاعات {isPrinted ? "چاپی" : "کالای عمومی"}
        </h3>

        <Row label="نام کالا" value={v.name} />
        <Row label="کد سپیدار" value={v.product_sepidar_code} />
        <Row label="دسته‌بندی" value={categoryLabel} />
        {!isPrinted && <Row label="برند" value={brandLabel} />}
        <Row
          label="مدل ها"
          value={
            v.variations?.length
              ? v.variations.map((variation) => (
                  <span key={variation.id ?? variation.name} className="block">
                    {variation.name} - {colorLabel(variation.color_id)}
                  </span>
                ))
              : undefined
          }
        />
        <Row label="تصویر اصلی" value={v.featured_media_id ? "انتخاب شده" : undefined} />
        <Row label="تصاویر گالری" value={v.gallery_media_ids?.length ? `${v.gallery_media_ids.length} تصویر` : undefined} />
        {v.short_description && <Row label="توضیحات" value={`${v.short_description.slice(0, 60)}${v.short_description.length > 60 ? "…" : ""}`} />}

        {isPrinted ? (
          <>
            <Row label="واحد اندازه‌گیری کالا" value={uomLabel} />
            <Row label="جنس" value={v.material} />
            <Row label="سایز مشخص" value={v.has_fixed_size ? (v.size_type === "boxed" ? "جعبه" : "غیر جعبه") : "خیر"} />
            {v.has_fixed_size && v.size_type === "boxed" && (
              <Row
                label="ابعاد جعبه (cm)"
                value={`${v.box_width ?? "—"} × ${v.box_length ?? "—"} × ${v.box_height ?? "—"}`}
              />
            )}
            {v.has_fixed_size && v.size_type === "unboxed" && (
              <Row label="ابعاد (cm)" value={`${v.box_width ?? "—"} × ${v.box_length ?? "—"}`} />
            )}
          </>
        ) : (
          <>
            <Row label="واحد اندازه‌گیری" value={uomLabel} />
            <Row
              label="وزن"
              value={v.weight_enabled ? `${v.weight_value ?? ""} ${weightUnitLabel} (${v.weight_kg ?? "—"} kg)` : "خاموش"}
            />
            <Row
              label="ابعاد (cm)"
              value={v.dimensions_enabled ? `${v.width ?? "—"} × ${v.length ?? "—"} × ${v.height ?? "—"}` : "خاموش"}
            />
          </>
        )}

        <Row label="انبار پیش‌فرض کالا" value={warehouseLabel} />
        <Row label="اطلاعات انبارداری" value={v.storage_info ? `${v.storage_info.slice(0, 60)}${v.storage_info.length > 60 ? "…" : ""}` : undefined} />
        <Row label="دارای انقضا" value={v.has_expiration ? "بله" : "خیر"} />
        {v.has_expiration && (
          <Row label="تاریخ انقضا" value={v.expiration_date} />
        )}
        <Row label="نیاز به سریال" value={v.needs_serial ? "بله" : "خیر"} />
        <Row label="قابل برندینگ" value={v.can_be_branded ? "بله" : "خیر"} />
        <Row label="فایل‌ها" value={v.has_files ? `${v.files?.length ?? 0} فایل` : "ندارد"} />
      </div>
    </div>
  );
}