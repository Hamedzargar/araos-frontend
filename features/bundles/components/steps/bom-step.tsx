"use client";

import { useState } from "react";
import { MoreVertical, PackagePlus, Pencil, Trash2, Eye, Plus } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { BundleFormValues } from "../../schemas/bundle.schema";
import { BomItem } from "../../types/bundle.types";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { BomItemModal, ProductOption } from "../bom-item-modal";

interface BomStepProps {
  formMethods: UseFormReturn<BundleFormValues>;
  productOptions: ProductOption[];
  bundleName: string;
}

let localId = -1;
const nextId = () => localId--;

function upsertRoot(list: BomItem[], item: BomItem, isEdit: boolean): BomItem[] {
  if (!isEdit) return [...list, item];
  return list.map((x) => (x.id === item.id ? item : x));
}

function insertChild(list: BomItem[], parentId: number, item: BomItem): BomItem[] {
  return list.map((x) => {
    if (x.id === parentId) return { ...x, children: [...(x.children ?? []), item] };
    if (x.children?.length) return { ...x, children: insertChild(x.children, parentId, item) };
    return x;
  });
}

function removeItem(list: BomItem[], id: number): BomItem[] {
  return list
    .filter((x) => x.id !== id)
    .map((x) => (x.children?.length ? { ...x, children: removeItem(x.children, id) } : x));
}

function typeLabel(p?: { product_type?: string | null } | null | undefined) {
  return p?.product_type === "printed" ? "چاپی" : "غیر چاپی";
}

export function BomStep({ formMethods, productOptions, bundleName }: BomStepProps) {
  const { setValue, watch } = formMethods;
  const bom = watch("bom") ?? [];
  const moq = watch("moq");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<{ item: BomItem | null; parentId: number | null }>({
    item: null,
    parentId: null,
  });
  const [detailsItem, setDetailsItem] = useState<BomItem | null>(null);
  const [modalNonce, setModalNonce] = useState(0);

  const commit = (item: BomItem) => {
    const isEdit = Boolean(editing.item?.id);
    if (!isEdit && item.id == null) item.id = nextId();
    let next = bom;
    if (isEdit) {
      // Replace in place by id (an edited item keeps its id).
      const replace = (list: BomItem[]): BomItem[] =>
        list.map((x) => (x.id === item.id ? item : x.children?.length ? { ...x, children: replace(x.children) } : x));
      next = replace(bom);
    } else if (editing.parentId != null) {
      next = insertChild(bom, editing.parentId, item);
    } else {
      next = upsertRoot(bom, item, false);
    }
    setValue("bom", next, { shouldDirty: true });
    setModalOpen(false);
    setEditing({ item: null, parentId: null });
  };

  const openAdd = (parentId: number | null) => {
    setModalNonce((n) => n + 1);
    setEditing({ item: null, parentId });
    setModalOpen(true);
  };

  const openEdit = (item: BomItem) => {
    setModalNonce((n) => n + 1);
    setEditing({ item, parentId: item.parent_id });
    setModalOpen(true);
  };

  const renderRow = (node: BomItem, depth: number) => (
    <div key={node.id} style={{ marginRight: depth * 20 }}>
      <div className="group flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800/60">
        <span className="inline-flex rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-zinc-700 dark:text-gray-300">
          {typeLabel(node.product)}
        </span>
        <span className="text-sm font-medium text-gray-900 dark:text-white">
          {node.product?.name ?? `محصول #${node.product_id}`}
        </span>
        <span className="text-[11px] text-gray-400">
          {node.quantity} {node.uom ?? ""}
        </span>
        {node.is_changeable && (
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
            قابل تغییر: {node.change_type === "alternative" ? "جایگزین" : "اختصاصی"}
          </span>
        )}
        {node.check_mode === "mandatory" && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-900/40 dark:text-red-300">
            بررسی اجباری
          </span>
        )}
        {node.alternatives && node.alternatives.length > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
            جایگزین: {node.alternatives.length}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => openAdd(node.id ?? 0)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30"
          >
            <Plus className="h-3 w-3" />
            افزودن فرزند
          </button>
          <div className="relative">
            <button
              type="button"
              className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-zinc-700"
              aria-label="عملیات"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDetailsItem(node)}
            className="rounded p-1 text-gray-400 hover:text-blue-600"
            aria-label="جزئیات"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(node)}
            className="rounded p-1 text-gray-400 hover:text-blue-600"
            aria-label="ویرایش"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("آیا از حذف این جزء اطمینان دارید؟")) {
                setValue("bom", removeItem(bom, node.id ?? 0), { shouldDirty: true });
              }
            }}
            className="rounded p-1 text-gray-400 hover:text-red-600"
            aria-label="حذف"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 space-y-2 border-r border-gray-200 pr-3 dark:border-zinc-700">
        {(node.children ?? []).map((c) => renderRow(c, depth + 1))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* گام اول */}
      <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          گام اول: پیکربندی سطوح سه‌گانه MOQ
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              { key: "level_one" as const, title: "سطح ۱ — سفارش پایه" },
              { key: "level_two" as const, title: "سطح ۲ — تغییرات میان‌رده" },
              { key: "level_three" as const, title: "سطح ۳ —  اختصاصی‌سازی" },
            ]
          ).map((lv) => (
            <div key={lv.key} className="rounded-md border border-gray-100 p-3 dark:border-zinc-800">
              <p className="mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">{lv.title}</p>
              <FormField label="تعداد" htmlFor={`moq-${lv.key}`}>
                <Input
                  id={`moq-${lv.key}`}
                  type="number"
                  min={1}
                  {...formMethods.register(`moq.${lv.key}`, { valueAsNumber: true })}
                />
              </FormField>
            </div>
          ))}
        </div>
      </div>

      {/* گام دوم */}
      <div className="space-y-4 rounded-lg border border-gray-200 p-4 dark:border-zinc-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              گام دوم: تخصیص اجزا به سطوح
            </h3>
            <p className="mt-0.5 text-[11px] text-gray-400">محصول پایه + زیردرخت‌های فرزند (pivot بر اساس product_id)</p>
          </div>
          <button
            type="button"
            onClick={() => openAdd(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-main-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-main-700"
          >
            <PackagePlus className="h-3.5 w-3.5" />
            افزودن کالا
          </button>
        </div>

        <div className="rounded-lg border border-gray-100 p-3 dark:border-zinc-800">
          <h4 className="mb-3 text-xs font-semibold text-gray-600 dark:text-gray-400">
            اجزای BOM — {bundleName || "باندل"}
          </h4>
          {bom.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">
              هنوز کالایی اضافه نشده است. روی «افزودن کالا» بزنید.
            </p>
          ) : (
            <div className="space-y-2">{bom.map((n) => renderRow(n, 0))}</div>
          )}
        </div>
      </div>

      <BomItemModal
        key={modalNonce}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing({ item: null, parentId: null });
        }}
        onSave={commit}
        productOptions={productOptions}
        moq={moq}
        parentId={editing.parentId}
        initial={editing.item}
      />

      {/* جزئیات محصول */}
      <Modal
        open={Boolean(detailsItem)}
        onClose={() => setDetailsItem(null)}
        title="جزئیات جزء BOM"
      >
        {detailsItem && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-gray-500 dark:text-gray-400">نام: </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {detailsItem.product?.name ?? "—"}
              </span>
            </p>
            <p>
              <span className="text-gray-500 dark:text-gray-400">نوع: </span>
              {typeLabel(detailsItem.product)}
            </p>
            <p>
              <span className="text-gray-500 dark:text-gray-400">تعداد: </span>
              {detailsItem.quantity} {detailsItem.uom ?? ""}
            </p>
            <p>
              <span className="text-gray-500 dark:text-gray-400">بررسی مجدد: </span>
              {detailsItem.check_mode === "mandatory" ? "اجباری" : "عادی"}
            </p>
            <p>
              <span className="text-gray-500 dark:text-gray-400">قابلیت تغییر: </span>
              {detailsItem.is_changeable
                ? detailsItem.change_type === "alternative"
                  ? "کالای جایگزین"
                  : "طراحی اختصاصی"
                : "خیر"}
            </p>
            {detailsItem.alternatives && detailsItem.alternatives.length > 0 && (
              <div>
                <p className="mb-1 text-gray-500 dark:text-gray-400">جایگزین‌ها:</p>
                <ul className="list-inside list-disc space-y-0.5 text-xs">
                  {detailsItem.alternatives!.map((a, i) => (
                    <li key={i}>
                      {a.product?.name ?? `محصول #${a.product_id}`} — {a.quantity} {a.uom ?? ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}