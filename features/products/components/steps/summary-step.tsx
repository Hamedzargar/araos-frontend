"use client";

import { UseFormReturn } from "react-hook-form";
import { ProductFormValues, WEIGHT_UNITS } from "../../schemas/product.schema";
import { Button } from "@/components/ui/button";

interface SummaryStepProps {
  formMethods: UseFormReturn<ProductFormValues>;
  isLoading?: boolean;
  isEditMode: boolean;
  onPublish: () => void;
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b border-gray-100 py-2 text-sm last:border-0 dark:border-zinc-800">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium text-gray-900 dark:text-white">{value || "—"}</span>
    </div>
  );
}

export function SummaryStep({ formMethods, isLoading, isEditMode, onPublish }: SummaryStepProps) {
  const v = formMethods.watch();
  const isPrinted = v.product_type === "printed";
  const weightUnitLabel = WEIGHT_UNITS.find((u) => u.value === v.weight_unit)?.label ?? v.weight_unit;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-gray-200 p-5 dark:border-zinc-700">
        <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">
          مرور اطلاعات {isPrinted ? "چاپی" : "غیر چاپی"}
        </h3>

        <Row label="نام محصول" value={v.name} />
        <Row label="اسلاگ" value={v.slug} />
        <Row label="دسته‌بندی" value={v.category_id ? `#${v.category_id}` : undefined} />
        {!isPrinted && <Row label="برند" value={v.brand_id ? `#${v.brand_id}` : undefined} />}
        <Row label="واریانت‌ها" value={`${v.variations?.length ?? 0} واریانت`} />
        <Row label="تأمین‌کنندگان" value={v.suppliers_enabled ? `${v.suppliers?.length ?? 0} مورد` : "نمی‌خواهد"} />
        <Row label="تصویر اصلی" value={v.featured_media_id ? "انتخاب شده" : undefined} />
        <Row label="تصاویر گالری" value={v.gallery_media_ids?.length ? `${v.gallery_media_ids.length} تصویر` : undefined} />
        {v.short_description && <Row label="توضیحات" value={`${v.short_description.slice(0, 60)}${v.short_description.length > 60 ? "…" : ""}`} />}

        {isPrinted ? (
          <>
            <Row label="جنس" value={v.material} />
            <Row label="واحد جنس" value={v.material_uom_id ? `#${v.material_uom_id}` : undefined} />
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
            <Row label="واحد اندازه‌گیری" value={v.unit_of_measure_id ? `#${v.unit_of_measure_id}` : undefined} />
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

        <Row label="اطلاعات انبارداری" value={v.storage_info ? `${v.storage_info.slice(0, 60)}${v.storage_info.length > 60 ? "…" : ""}` : undefined} />
        <Row label="دارای انقضا" value={v.has_expiration ? "بله" : "خیر"} />
        <Row label="نیاز به سریال" value={v.needs_serial ? "بله" : "خیر"} />
        <Row label="قابل برندینگ" value={v.can_be_branded ? "بله" : "خیر"} />
        <Row label="فایل‌ها" value={v.has_files ? `${v.files?.length ?? 0} فایل` : "ندارد"} />
      </div>

      <Button type="button" variant="primary" size="lg" disabled={isLoading} className="w-full" onClick={onPublish}>
        {isLoading ? "در حال ذخیره‌سازی..." : isEditMode ? "انتشار تغییرات" : "انتشار محصول"}
      </Button>
    </div>
  );
}