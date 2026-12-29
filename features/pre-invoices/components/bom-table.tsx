"use client";

// features/pre-invoices/components/bom-table.tsx
import { useState } from "react";
import { Eye, Image as ImageIcon } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { InfoRow } from "@/components/ui/info-row";
import { MediaImage } from "@/components/ui/media-image";
import { SectionCard } from "@/components/ui/section-card";
import { cn, formatQuantity } from "@/lib/utils";
import type { BomItem, BomProduct } from "@/features/bundles/types/bundle.types";

const INDENT_CLASSES = ["pr-0", "pr-6", "pr-12", "pr-16"];
const indentClass = (depth: number) =>
  INDENT_CLASSES[Math.min(depth, INDENT_CLASSES.length - 1)];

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
  return node.product?.name ?? `کالا #${node.product_id}`;
}

function categoryName(node: BomItem) {
  return node.product?.category_path ?? node.product?.category?.name ?? "—";
}

// sady: برچسب فارسی نوع کالا (به‌جای نمایش خام printed/general)
function typeLabel(product?: BomProduct | null) {
  if (!product) return undefined;
  if (product.product_type_label) return product.product_type_label;
  return product.product_type === "printed" ? "چاپی" : "کالای عمومی";
}

// sady: نمایش ابعاد به‌صورت "طول × عرض × ارتفاع" بدون صفرهای اضافی
function dimensions(product?: BomProduct | null) {
  if (!product) return undefined;
  const values = [product.length, product.width, product.height].filter(
    (value): value is number => value != null
  );
  return values.length
    ? values.map((value) => formatQuantity(value)).join(" × ")
    : undefined;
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
                {/* sady: حذف صفرهای اعشاری اضافی تعداد (1.0000 → 1) */}
                <td className="p-4">{formatQuantity(node.quantity)}</td>
                <td className="p-4">
                  {/* sady: به‌جای کلمه «جزییات» آیکون چشم نمایش داده می‌شود */}
                  <button
                    type="button"
                    onClick={() => setSelected(node)}
                    aria-label={`جزییات ${productName(node)}`}
                    title="جزییات"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-main-600 transition-colors hover:bg-main-50"
                  >
                    <Eye className="h-4 w-4" />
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
  // sady: دیتای کامل محصول برای نمایش در مودال جزئیات
  const product = node?.product ?? null;
  const description =
    product?.long_description ?? product?.short_description ?? null;

  return (
    <Modal
      open={!!node}
      onClose={onClose}
      title="جزییات کالا"
      description={node ? productName(node) : undefined}
      size="lg"
    >
      {node && (
        <div className="flex flex-col gap-4">
          {/* sady: تصویر کالا طبق استاندارد ProductPreviewDrawer */}
          <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-lg bg-gray-50">
            {product?.featured_image ? (
              <MediaImage
                src={product.featured_image}
                alt={productName(node)}
                fill
                sizes="640px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center gap-2 text-xs text-gray-400">
                <ImageIcon className="h-5 w-5" />
                <span>تصویر کالا</span>
              </div>
            )}
          </div>

          {/* sady: اطلاعات پایه کالا */}
          <SectionCard title="اطلاعات کالا">
            <div className="flex flex-col">
              <InfoRow label="کالا" value={productName(node)} />
              <InfoRow
                label="کد کالا"
                value={
                  product?.sku ? <span dir="ltr">{product.sku}</span> : undefined
                }
              />
              <InfoRow label="دسته‌بندی" value={categoryName(node)} />
              <InfoRow label="نوع کالا" value={typeLabel(product)} />
              <InfoRow
                label="واحد سنجش"
                value={product?.unit_of_measure?.name}
              />
              {/* sady: تعداد بدون صفرهای اعشاری اضافی */}
              <InfoRow
                label="تعداد"
                value={formatQuantity(node.quantity)}
              />
            </div>
          </SectionCard>

          {/* sady: مشخصات فنی کالا */}
          <SectionCard title="مشخصات فنی">
            <div className="flex flex-col">
              <InfoRow label="برند" value={product?.brand?.name} />
              <InfoRow
                label="رنگ"
                value={
                  product?.color ? (
                    <span className="inline-flex items-center gap-1.5">
                      {product.color.hex && (
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-gray-200"
                          style={{ backgroundColor: product.color.hex }}
                        />
                      )}
                      {product.color.name}
                    </span>
                  ) : undefined
                }
              />
              <InfoRow
                label="وزن"
                value={
                  product?.weight != null
                    ? `${formatQuantity(product.weight)} کیلوگرم`
                    : undefined
                }
              />
              <InfoRow label="ابعاد" value={dimensions(product)} />
              <InfoRow label="جنس" value={product?.material} />
              <InfoRow
                label="برندپذیر"
                value={
                  product?.is_brandable != null
                    ? product.is_brandable
                      ? "بله"
                      : "خیر"
                    : undefined
                }
              />
              <InfoRow
                label="فایل طراحی"
                value={
                  product?.has_files != null
                    ? product.has_files
                      ? "دارد"
                      : "ندارد"
                    : undefined
                }
              />
            </div>
          </SectionCard>

          {/* sady: توضیحات کالا (در صورت وجود) */}
          {description && (
            <SectionCard title="توضیحات">
              <p className="text-justify text-sm leading-7 text-gray-700">
                {description}
              </p>
            </SectionCard>
          )}

          {/* sady: بخش «اطلاعات BOM» طبق درخواست حذف شد؛ فقط جایگزین‌ها (در صورت وجود) می‌مانند */}
          {node.change_type === "alternative" &&
            (node.alternatives?.length ?? 0) > 0 && (
              <SectionCard title="جایگزین‌ها">
                <ul className="space-y-1">
                  {node.alternatives?.map((alt) => (
                    <li
                      key={alt.product_id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm"
                    >
                      <span className="text-gray-900">
                        {alt.product?.name ?? `کالا #${alt.product_id}`}
                      </span>
                      <span className="text-gray-500">
                        ×{formatQuantity(alt.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}
        </div>
      )}
    </Modal>
  );
}
