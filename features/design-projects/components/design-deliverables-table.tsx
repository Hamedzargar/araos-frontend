"use client";

// features/design-projects/components/design-deliverables-table.tsx
import { useState } from "react";
import { AlertTriangle, Eye, Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  designRowNeedsAction,
  PART_ACTION_LABELS,
  PART_STATUS_TONE,
} from "../lib/part-status";
import { DESIGN_KIND_LABELS } from "./design-row-status";
import { DesignAssignmentControl } from "./design-assignment-control";
import { ProductPreviewDrawer } from "./product-preview-drawer";
import type {
  DesignPartAction,
  DesignProjectDetail,
  DesignProjectItem,
} from "../types";

const COLUMN_COUNT = 8;

function actionLabel(action?: DesignPartAction | null): string {
  const key = action?.key;
  if (key && PART_ACTION_LABELS[key]) return PART_ACTION_LABELS[key];
  return action?.label ?? "بررسی";
}

/** Substituted rows show the substituted product; others show the main product. */
function displayProductName(item: DesignProjectItem): string {
  if (item.design_control_status === "substituted") {
    return (
      item.substituted_product?.name ??
      item.product?.name ??
      `#${item.product_id}`
    );
  }
  return item.bom_product?.name ?? item.product?.name ?? `#${item.product_id}`;
}

/** Per-bundle quantity (the row `quantity` is the total for the invoice line). */
function perBundleQuantity(
  item: DesignProjectItem,
  orderQuantity: number
): string {
  if (item.quantity == null || orderQuantity <= 0) return "—";
  const value = item.quantity / orderQuantity;
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2);
  const uom = item.unit_of_measure?.symbol ?? item.unit_of_measure?.name ?? "";
  return `${formatted} ${uom}`.trim();
}

/**
 * A mandatory row needs a file because another row's product was substituted.
 * Returns the tooltip text, or null when the row is not affected.
 */
function substitutionReason(
  item: DesignProjectItem,
  substituted: DesignProjectItem | undefined
): string | null {
  if (!substituted) return null;
  if (item.design_control_status === "substituted") return null;
  if (item.part_key !== "needs_file" || item.check_mode !== "mandatory") {
    return null;
  }
  const from =
    substituted.bom_product?.name ??
    substituted.product?.name ??
    `#${substituted.product_id}`;
  const to =
    substituted.substituted_product?.name ??
    substituted.product?.name ??
    `#${substituted.product_id}`;
  return `به دلیل تغییر کالای ${from} به ${to}`;
}

/**
 * Unified deliverables table for a design project (design-operation.md §4/§5).
 *
 * Every `invoice_item_components` row the order must deliver is listed — the
 * customer's chosen alternative or the unchanged main product — with its
 * server-derived part status and action. The final brief is not a bundle part,
 * so it is rendered as a single colspanned row at the end.
 */
export function DesignDeliverablesTable({
  project,
  onOpenPart,
}: {
  project: DesignProjectDetail;
  onOpenPart: (partKey: string, itemId?: number) => void;
}) {
  const [previewProductId, setPreviewProductId] = useState<number | null>(null);

  const items = project.items ?? [];
  const briefPart = project.parts.find((part) => part.key === "final_brief");
  const briefApproved =
    project.final_brief?.approved === true ||
    Boolean(project.final_brief?.approved_at) ||
    briefPart?.done === true;
  const substituted = items.find(
    (item) => item.design_control_status === "substituted"
  );
  const flagged = items.filter(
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
              <th className="p-4 font-bold text-gray-900">کالا</th>
              <th className="p-4 text-center font-bold text-gray-900">نقش</th>
              <th className="p-4 text-center font-bold text-gray-900">تعداد</th>
              <th className="p-4 text-center font-bold text-gray-900">وضعیت</th>
              <th className="p-4 text-center font-bold text-gray-900">مسئول</th>
              <th className="p-4 text-center font-bold text-gray-900">
                جزئیات
              </th>
              <th className="p-4 text-center font-bold text-gray-900">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              const kinds = item.kinds ?? [];
              const reason = substitutionReason(item, substituted);
              const rejected = item.part_status === "supplier_rejected";
              const needsAction = designRowNeedsAction(item);

              return (
                <tr
                  key={item.id}
                  className="border-b border-gray-100 transition-colors last:border-0 hover:bg-gray-50"
                >
                  <td className="p-4 text-center text-gray-600">{index + 1}</td>
                  <td className="p-4 text-gray-800">
                    {displayProductName(item)}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap justify-center gap-1">
                      {kinds.length > 0 ? (
                        kinds.map((kind) => (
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
                    {perBundleQuantity(item, project.order_quantity)}
                  </td>
                  <td className="p-4 text-center">
                    {rejected ? (
                      <span className="inline-flex items-center gap-1">
                        <Badge tone="red">رد شده</Badge>
                        {reason && (
                          <span title={reason} className="inline-flex">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                          </span>
                        )}
                      </span>
                    ) : needsAction ? (
                      <span className="inline-flex items-center gap-1">
                        <Badge tone="amber">نیازمند اقدام</Badge>
                        {reason && (
                          <span title={reason} className="inline-flex">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                          </span>
                        )}
                      </span>
                    ) : null}
                  </td>
                  <td className="p-4">
                    <DesignAssignmentControl
                      projectId={project.id}
                      target="item"
                      itemId={item.id}
                      assignedAdminId={item.assigned_admin_id}
                      assignedAdmin={item.assigned_admin}
                      isAssignedToMe={item.is_assigned_to_me}
                      canTakeTask={item.can_take_task && needsAction}
                      canChangeAdmin={item.can_change_admin}
                      compact
                    />
                  </td>
                  <td className="p-4 text-center">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                      onClick={() => setPreviewProductId(item.product_id)}
                    >
                      <Eye className="h-4 w-4" />
                      جزئیات
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    {item.part_key ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenPart(item.part_key!, item.id)}
                      >
                        {actionLabel(item.part_action)}
                      </Button>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}

            {items.length === 0 && (
              <tr>
                <td colSpan={COLUMN_COUNT} className="p-6 text-center text-gray-400">
                  جزئی یافت نشد.
                </td>
              </tr>
            )}

            <tr className="border-t-2 border-gray-200 bg-gray-50/60">
              <td colSpan={COLUMN_COUNT} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">
                      بریف اجرایی
                    </span>
                    <Badge
                      tone={
                        briefApproved
                          ? PART_STATUS_TONE[briefPart?.status ?? "not_started"]
                          : "amber"
                      }
                    >
                      {briefApproved
                        ? briefPart?.status_label ?? "تایید شده"
                        : "در انتظار بازبینی"}
                    </Badge>
                    <DesignAssignmentControl
                      projectId={project.id}
                      target="final_brief"
                      assignedAdminId={project.final_brief?.assigned_admin_id}
                      assignedAdmin={project.final_brief?.assigned_admin}
                      isAssignedToMe={project.final_brief?.is_assigned_to_me}
                      canTakeTask={
                        project.final_brief?.can_take_task && !briefPart?.done
                      }
                      canChangeAdmin={project.final_brief?.can_change_admin}
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenPart("final_brief")}
                  >
                    {actionLabel(briefPart?.action)}
                  </Button>
                </div>
              </td>
            </tr>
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
