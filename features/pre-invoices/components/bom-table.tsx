"use client";

// features/pre-invoices/components/bom-table.tsx
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { cn } from "@/lib/utils";
import type {
  BomChangeType,
  BomItem,
} from "@/features/bundles/types/bundle.types";

const INDENT_CLASSES = ["pr-0", "pr-6", "pr-12", "pr-16"];
const indentClass = (depth: number) =>
  INDENT_CLASSES[Math.min(depth, INDENT_CLASSES.length - 1)];

const CHANGE_TYPE_LABELS: Record<NonNullable<BomChangeType>, string> = {
  alternative: "جایگزین",
  custom_design: "طراحی اختصاصی",
};

interface FlatRow {
  node: BomItem;
  depth: number;
}

function flatten(nodes: BomItem[], depth = 0, acc: FlatRow[] = []): FlatRow[] {
  for (const node of nodes) {
    acc.push({ node, depth });
    if (node.children?.length) flatten(node.children, depth + 1, acc);
  }
  return acc;
}

function productName(node: BomItem) {
  return node.product?.name ?? `محصول #${node.product_id}`;
}

function categoryName(node: BomItem) {
  return node.product?.category_path ?? node.product?.category?.name ?? "—";
}

/** Flat, indented BOM table with a per-row details modal (view-only). */
export function BomTable({ nodes }: { nodes: BomItem[] }) {
  const [selected, setSelected] = useState<BomItem | null>(null);
  const rows = flatten(nodes);

  if (rows.length === 0) {
    return (
      <p className="p-6 text-sm text-gray-500">هیچ جزء BOM ثبت نشده است.</p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-right text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="whitespace-nowrap p-4 text-right font-bold text-gray-900">
                ردیف
              </th>
              <th className="whitespace-nowrap p-4 text-right font-bold text-gray-900">
                کالا
              </th>
              <th className="whitespace-nowrap p-4 text-right font-bold text-gray-900">
                دسته‌بندی
              </th>
              <th className="whitespace-nowrap p-4 text-right font-bold text-gray-900">
                تعداد
              </th>
              <th className="whitespace-nowrap p-4 text-right font-bold text-gray-900">
                جزییات
              </th>
            </tr>
          </thead>
          <tbody className="text-gray-500">
            {rows.map(({ node, depth }, index) => (
              <tr
                key={node.id ?? `${node.product_id}-${index}`}
                className="border-b border-gray-200 transition-colors last:border-0 hover:bg-gray-50"
              >
                <td className="p-4">{index + 1}</td>
                <td className="p-4 text-gray-900">
                  <span className={cn("inline-block", indentClass(depth))}>
                    {productName(node)}
                  </span>
                </td>
                <td className="p-4">{categoryName(node)}</td>
                <td className="p-4">{node.quantity}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => setSelected(node)}
                    className="text-main-600 hover:underline"
                  >
                    جزییات
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <BomNodeDetailsModal node={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function BomNodeDetailsModal({
  node,
  onClose,
}: {
  node: BomItem | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!node}
      onClose={onClose}
      title="جزییات کالا"
      description={node ? productName(node) : undefined}
      size="lg"
    >
      {node && (
        <div className="space-y-4">
          <div className="rounded-lg border border-gray-100">
            <InfoRow label="کالا" value={productName(node)} />
            <InfoRow label="دسته‌بندی" value={categoryName(node)} />
            <InfoRow label="تعداد" value={node.quantity} />
            <InfoRow
              label="واحد سنجش"
              value={node.product?.unit_of_measure?.name}
            />
            <InfoRow label="نوع کالا" value={node.product?.product_type} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {node.change_type && (
              <Badge tone="blue">{CHANGE_TYPE_LABELS[node.change_type]}</Badge>
            )}
            {node.is_changeable && <Badge tone="amber">قابل تغییر</Badge>}
          </div>

          {node.change_type === "alternative" &&
            (node.alternatives?.length ?? 0) > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">
                  جایگزین‌ها
                </p>
                <ul className="space-y-1">
                  {node.alternatives?.map((alt) => (
                    <li
                      key={alt.product_id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm"
                    >
                      <span className="text-gray-900">
                        {alt.product?.name ?? `محصول #${alt.product_id}`}
                      </span>
                      <span className="text-gray-500">×{alt.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      )}
    </Modal>
  );
}
