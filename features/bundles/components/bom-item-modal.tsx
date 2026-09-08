"use client";

import { useMemo, useState } from "react";
import Select from "react-select";
import { Plus, Trash2 } from "lucide-react";
import { BomItem, BomProduct } from "../types/bundle.types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { selectClassNames } from "@/components/ui/react-select-styles";

export interface ProductOption {
  value: number;
  label: string;
  product: BomProduct;
}

interface BomItemModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (item: BomItem) => void;
  productOptions: ProductOption[];
  moq: { level_one: number; level_two: number; level_three: number };
  /** When set, the item is attached as a child of this node. */
  parentId?: number | null;
  /** When provided, opens in edit mode. */
  initial?: BomItem | null;
}

const boxClass = (active: boolean) =>
  `w-full rounded-lg border px-4 py-3 text-right transition-colors ${
    active
      ? "border-main-600 bg-main-50 dark:bg-main-950/30"
      : "border-gray-200 hover:border-gray-300 dark:border-zinc-700"
  }`;

export function BomItemModal({
  open,
  onClose,
  onSave,
  productOptions,
  moq,
  parentId = null,
  initial = null,
}: BomItemModalProps) {
  const [productId, setProductId] = useState<number | null>(initial?.product_id ?? null);
  const [quantity, setQuantity] = useState<number>(initial?.quantity ?? 1);
  const [checkMode, setCheckMode] = useState<"normal" | "mandatory">(
    initial?.check_mode ?? "normal"
  );
  const [isChangeable, setIsChangeable] = useState<boolean>(
    initial?.is_changeable ?? false
  );
  const [changeType, setChangeType] = useState<"alternative" | "custom_design" | null>(
    initial?.change_type ?? null
  );
  const [altLevel, setAltLevel] = useState<2 | 3>(2);
  const [alternatives, setAlternatives] = useState<
    Array<{ product_id: number; quantity: number }>
  >(
    initial?.alternatives?.map((a) => ({ product_id: a.product_id, quantity: a.quantity })) ?? []
  );

  const selectedProduct = useMemo(
    () => productOptions.find((o) => o.value === productId)?.product ?? null,
    [productOptions, productId]
  );

  const uom = selectedProduct?.unit_of_measure
    ? selectedProduct.unit_of_measure.symbol || selectedProduct.unit_of_measure.name
    : null;

  const lockMessage = (() => {
    if (!isChangeable) return `این جزء روی «سطح ۱ — ${moq.level_one} عدد» قفل خواهد شد.`;
    if (changeType === "custom_design") return `این جزء روی «سطح ۳ — ${moq.level_three} عدد» قفل خواهد شد.`;
    if (changeType === "alternative" && altLevel === 3)
      return `این جزء روی «سطح ۳ — ${moq.level_three} عدد» قفل خواهد شد.`;
    return null;
  })();

  const availableProducts = productOptions.filter((o) => o.value !== productId);

  const handleSave = () => {
    if (!productId || !quantity) return;
    onSave({
      ...(initial?.id ? { id: initial.id } : {}),
      product_id: productId,
      product: selectedProduct ?? undefined,
      parent_id: initial?.parent_id ?? parentId,
      quantity,
      uom,
      check_mode: checkMode,
      is_changeable: isChangeable,
      change_type: isChangeable ? changeType : null,
      alternatives,
      children: initial?.children ?? [],
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "ویرایش جزء پیکربندی BOM" : "افزودن جزء به پیکربندی BOM"}
      size="lg"
    >
      <div className="space-y-5">
        <FormField label="انتخاب جزء از بانک BOM" htmlFor="bom-product">
          <Select
            instanceId="bom-product"
            placeholder="انتخاب محصول..."
            noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
            options={productOptions}
            value={productOptions.find((o) => o.value === productId) ?? null}
            onChange={(opt) => setProductId(opt?.value ?? null)}
            classNames={selectClassNames}
          />
        </FormField>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">
              تعداد / مقدار استفاده
            </label>
            <input
              type="number"
              min={0.01}
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-xs text-gray-600 dark:text-gray-400">
              واحد سنجش
            </label>
            <input
              readOnly
              value={uom ?? "—"}
              placeholder="از محصول خوانده می‌شود"
              className="block w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-gray-600 dark:text-gray-400">
            حالت بررسی مجدد
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCheckMode("normal")}
              className={boxClass(checkMode === "normal")}
            >
              <p className="text-sm font-medium text-gray-900 dark:text-white">عادی</p>
              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                نیازی به بررسی مجدد در واحد عملیات دیزاین ندارد.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setCheckMode("mandatory")}
              className={boxClass(checkMode === "mandatory")}
            >
              <p className="text-sm font-medium text-gray-900 dark:text-white">نیازمند بررسی اجباری</p>
              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                در صورت جایگزینی سایر اقلام، نیازمند بررسی مجدد در واحد عملیات دیزاین است.
              </p>
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-gray-600 dark:text-gray-400">
            آیا این جزء قابلیت تغییر دارد؟
          </label>
          <div className="flex gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              <input
                type="radio"
                name="bom-changeable"
                checked={isChangeable}
                onChange={() => setIsChangeable(true)}
                className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              بله
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              <input
                type="radio"
                name="bom-changeable"
                checked={!isChangeable}
                onChange={() => {
                  setIsChangeable(false);
                  setChangeType(null);
                  setAlternatives([]);
                }}
                className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              خیر
            </label>
          </div>
        </div>

        {isChangeable && (
          <FormField label="نوع تغییر" htmlFor="bom-change-type">
            <div className="flex gap-2">
              {(
                [
                  { value: "alternative", label: "کالای جایگزین" },
                  { value: "custom_design", label: "طراحی اختصاصی" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setChangeType(opt.value);
                    if (opt.value === "custom_design") setAlternatives([]);
                  }}
                  className={boxClass(changeType === opt.value)}
                >
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </FormField>
        )}

        {isChangeable && changeType === "alternative" && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-gray-600 dark:text-gray-400">
                حداقل مقدار سفارش
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAltLevel(2)}
                  className={boxClass(altLevel === 2)}
                >
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    حداقل مقدار سفارش سطح ۲
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setAltLevel(3)}
                  className={boxClass(altLevel === 3)}
                >
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    حداقل مقدار سفارش سطح ۳
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600 dark:text-gray-400">
                  کالای جایگزین مجاز
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setAlternatives((a) => [...a, { product_id: 0, quantity: 1 }])
                  }
                  className="inline-flex items-center gap-1 rounded bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700"
                >
                  <Plus className="h-3 w-3" />
                  افزودن جایگزین
                </button>
              </div>
              {alternatives.map((alt, i) => {
                const altProduct = productOptions.find((o) => o.value === alt.product_id)?.product;
                return (
                  <div key={i} className="flex items-end gap-2 rounded-md border border-gray-100 p-2 dark:border-zinc-800">
                    <div className="flex-1">
                      <Select
                        instanceId={`bom-alt-${i}`}
                        placeholder="کالای جایگزین مجاز..."
                        noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
                        options={availableProducts}
                        value={availableProducts.find((o) => o.value === alt.product_id) ?? null}
                        onChange={(opt) =>
                          setAlternatives((a) =>
                            a.map((x, xi) => (xi === i ? { ...x, product_id: opt?.value ?? 0 } : x))
                          )
                        }
                        classNames={selectClassNames}
                      />
                    </div>
                    <div className="flex w-40 items-center gap-1">
                      <input
                        type="number"
                        min={0.01}
                        step="any"
                        value={alt.quantity}
                        onChange={(e) =>
                          setAlternatives((a) =>
                            a.map((x, xi) => (xi === i ? { ...x, quantity: Number(e.target.value) } : x))
                          )
                        }
                        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                      />
                      <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                        {altProduct?.unit_of_measure?.symbol ||
                          altProduct?.unit_of_measure?.name ||
                          "—"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAlternatives((a) => a.filter((_, xi) => xi !== i))}
                      className="text-red-500 hover:text-red-700"
                      aria-label="حذف جایگزین"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {lockMessage && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
            {lockMessage}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 dark:border-zinc-800">
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button variant="primary" disabled={!productId || !quantity} onClick={handleSave}>
            ذخیره
          </Button>
        </div>
      </div>
    </Modal>
  );
}