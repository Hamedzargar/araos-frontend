"use client";

// features/design-projects/components/bom-items-table.tsx
import { useState } from "react";
import { Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { DESIGN_CONTROL_TONE } from "../lib/part-status";
import { DESIGN_KIND_LABELS, SupplierFileStatus } from "./design-row-status";
import { ProductPreviewDrawer } from "./product-preview-drawer";
import type { DesignProjectItem } from "../types";

/** Ordered BOM rows (design-operation.md §4) — rendered above the checklist. */
export function BomItemsTable({ items }: { items: DesignProjectItem[] }) {
  const [previewProductId, setPreviewProductId] = useState<number | null>(null);

  const rows = items.filter((item) => item.is_bom);
  const flagged = rows.filter(
    (item) => item.design_control_status !== "unchanged"
  );

  return (
    <>
      {flagged.length > 0 && (
        <Alert tone="warning" icon={<Info className="h-5 w-5" />}>
          <p>یک کالای جایگزین‌شده وجود دارد.</p>
          {flagged.map(
            (item) =>
              item.substitution_reason && (
                <p key={item.id}>{item.substitution_reason}</p>
              )
          )}
        </Alert>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="p-4 text-center font-bold text-gray-900">#</th>
              <th className="p-4 font-bold text-gray-900">کالای اصلی</th>
              <th className="p-4 font-bold text-gray-900">کالای جایگزین شده</th>
              <th className="p-4 text-center font-bold text-gray-900">نوع طراحی</th>
              <th className="p-4 text-center font-bold text-gray-900">تعداد</th>
              <th className="p-4 text-center font-bold text-gray-900">لینک کالا</th>
              <th className="p-4 text-center font-bold text-gray-900">کنترل طراحی</th>
              <th className="p-4 text-center font-bold text-gray-900">
                وضعیت
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => {
              const designKinds = (item.kinds ?? []).filter(
                (kind) => kind !== "bom"
              );

              return (
                <tr
                  key={item.id}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center text-gray-600">{index + 1}</td>
                  <td className="p-4 text-gray-800">
                    {item.bom_product?.name ??
                      item.product?.name ??
                      `#${item.product_id}`}
                  </td>
                  <td className="p-4 text-gray-500">
                    {item.design_control_status === "substituted"
                      ? item.substituted_product?.name ??
                        item.product?.name ??
                        (item.substituted_product_id != null
                          ? `#${item.substituted_product_id}`
                          : "—")
                      : "—"}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap justify-center gap-1">
                      {designKinds.length > 0 ? (
                        designKinds.map((kind) => (
                          <Badge key={kind} tone="gray">
                            {DESIGN_KIND_LABELS[kind] ?? kind}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-center text-gray-600">
                    {item.quantity != null
                      ? `${item.quantity} ${
                          item.unit_of_measure?.symbol ??
                          item.unit_of_measure?.name ??
                          ""
                        }`.trim()
                      : "—"}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      type="button"
                      className="font-medium text-blue-600 hover:underline"
                      onClick={() => setPreviewProductId(item.product_id)}
                    >
                      مشاهده
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    <Badge tone={DESIGN_CONTROL_TONE[item.design_control_status]}>
                      {item.design_control_status_label ??
                        item.design_control_status}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    <SupplierFileStatus item={item} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-gray-400">
                  جزئی یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ProductPreviewDrawer
        productId={previewProductId}
        onClose={() => setPreviewProductId(null)}
      />
    </>
  );
}
