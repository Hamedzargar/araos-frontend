"use client";

import { useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";
import { UseFormReturn, useFieldArray } from "react-hook-form";
import {
  SupplierFormValues,
  DETACH_REASON_OPTIONS,
} from "../../schemas/supplier.schema";
import { SupplierConnectedGoods } from "../../types/supplier.types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MultiSelect, Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { useDebouncedValue } from "@/features/data-table";
import { useProducts } from "@/features/products/hooks/use-products";
import { useWorkAreas } from "@/features/reference-data/hooks/use-reference-data";
import { cn } from "@/lib/utils";

interface GoodsStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
}

export function GoodsStep({ formMethods }: GoodsStepProps) {
  const { control, setValue, watch, getValues } = formMethods;
  const goods = useFieldArray<SupplierFormValues, "connected_goods", "key">({ control, name: "connected_goods" });

  const { data: workAreasData, isLoading: workAreasLoading } = useWorkAreas({ per_page: 1000 });
  const workAreaOptions = (workAreasData?.data ?? []).map((area) => ({
    value: area.id,
    label: area.name,
  }));
  const selectedAreaIds = watch("work_area_ids") ?? [];

  const [goodsModalOpen, setGoodsModalOpen] = useState(false);
  const [selectedGoods, setSelectedGoods] = useState<number[]>([]);

  const [detachModalOpen, setDetachModalOpen] = useState(false);
  const [detachIndex, setDetachIndex] = useState<number | null>(null);
  const [detachReason, setDetachReason] = useState("");
  const [detachNotes, setDetachNotes] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const searchQuery = useDebouncedValue(searchTerm, 400);
  const { data: goodsData, isLoading: goodsLoading } = useProducts(
    { search: searchQuery || undefined, per_page: 20 },
    goodsModalOpen
  );
  const searchedProducts = goodsData?.data ?? [];

  const openConnectModal = () => {
    setSelectedGoods([]);
    setSearchTerm("");
    setGoodsModalOpen(true);
  };

  const toggleSelected = (id: number) => {
    setSelectedGoods((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const confirmConnect = () => {
    const existingIds = getValues("connected_goods").map((g) => g.id);
    selectedGoods.forEach((id) => {
      if (existingIds.includes(id)) return;
      const product = searchedProducts.find((p) => Number(p.id) === id);
      if (!product) return;
      goods.append({
        id,
        name: product.name,
        code: product.sku ?? "",
        category: product.category?.name ?? "",
        has_supplier: Boolean(product.suppliers?.length),
      });
    });
    setGoodsModalOpen(false);
    setSelectedGoods([]);
  };

  const openDetachModal = (index: number) => {
    const reason = getValues(`connected_goods.${index}.detach_reason`) ?? "";
    const notes = getValues(`connected_goods.${index}.detach_notes`) ?? "";
    setDetachIndex(index);
    setDetachReason(reason);
    setDetachNotes(notes);
    setDetachModalOpen(true);
  };

  const confirmDetach = () => {
    if (detachIndex == null) return;
    if (detachReason) setValue(`connected_goods.${detachIndex}.detach_reason`, detachReason, { shouldDirty: true });
    if (detachNotes.trim()) setValue(`connected_goods.${detachIndex}.detach_notes`, detachNotes.trim(), { shouldDirty: true });
    goods.remove(detachIndex);
    setDetachModalOpen(false);
    setDetachIndex(null);
  };

  const detachGood = detachIndex != null ? (watch(`connected_goods.${detachIndex}`) as SupplierConnectedGoods | undefined) : undefined;

  return (
    <div className="space-y-6">
      {/* Work areas */}
      <div className="space-y-4 rounded-lg border border-gray-200 p-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">حوزه کاری و کالاهای متصل</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            حوزه‌های کاری را از فهرست انتخاب کنید
          </p>
        </div>

        <MultiSelect
          instanceId="supplier-work-areas"
          placeholder="انتخاب حوزه کاری..."
          noOptionsMessage={workAreasLoading ? "در حال بارگذاری..." : "حوزه کاری‌ای یافت نشد"}
          options={workAreaOptions}
          value={workAreaOptions.filter((o) => selectedAreaIds.includes(o.value))}
          onChange={(opts) =>
            setValue("work_area_ids", opts.map((o) => o.value), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      </div>

      {/* Connected goods */}
      <div className="space-y-4 rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-900">کالاهای متصل</h3>
        {goods.fields.length === 0 ? (
          <p className="py-4 text-center text-xs text-gray-400">کالایی به تأمین‌کننده متصل نشده است.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {goods.fields.map((field, index) => {
              const good = watch(`connected_goods.${index}`) as SupplierConnectedGoods;
              return (
                <div
                  key={field.id}
                  className={cn("flex items-center gap-3 px-4 py-3", index % 2 === 0 ? "bg-white" : "bg-gray-50")}
                >
                  <span className="text-sm text-gray-400">{index + 1}</span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    aria-label="انتخاب کالا"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{good.name}</p>
                    <p className="text-xs text-gray-500">
                      {good.code ? <>کد کالا: {good.code} </> : null}
                      {good.category ? <>● دسته‌بندی: {good.category}</> : null}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDetachModal(index)}
                    className="text-gray-400 hover:text-red-500"
                    aria-label="حذف کالا"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={openConnectModal}
          className="mt-3 w-full rounded-xl border-2 border-dashed border-gray-300 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 flex justify-center gap-2 items-center"
        >
          <Plus className="h-4 w-4" />
          اتصال کالای جدید
        </button>
      </div>

      {/* Modal 2: Connect Goods */}
      <Modal open={goodsModalOpen} onClose={() => setGoodsModalOpen(false)} title="اتصال کالا به تأمین‌کننده">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input placeholder="جستجو در بانک BOM..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
          <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
            {goodsLoading ? (
              <p className="px-4 py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
            ) : searchedProducts.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-gray-400">کالایی یافت نشد.</p>
            ) : (
              searchedProducts.map((product) => {
                const id = Number(product.id);
                const checked = selectedGoods.includes(id);
                return (
                  <div key={id} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.sku ? <>{product.sku} </> : null}
                        {product.category?.name ? <>{product.category.name}</> : null}
                      </p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                      {product.suppliers?.length ? "دارای تأمین‌کننده" : "بدون تأمین‌کننده"}
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelected(id)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      aria-label="انتخاب کالا"
                    />
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setGoodsModalOpen(false)}>انصراف</Button>
            <Button type="button" onClick={confirmConnect}>ثبت و اتصال کالا</Button>
          </div>
        </div>
      </Modal>

      {/* Modal 3: Detach */}
      <Modal open={detachModalOpen} onClose={() => setDetachModalOpen(false)} title="حذف کالای متصل">
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4">
            <div className="flex-1">
              {detachGood ? (
                <>
                  <p className="text-sm font-medium text-gray-900">{detachGood.name}</p>
                  <p className="text-xs text-gray-500">
                    {detachGood.code ? <>{detachGood.code} </> : null}
                    {detachGood.category ? <>{detachGood.category}</> : null}
                  </p>
                </>
              ) : null}
            </div>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-gray-600">
              کالای انتخاب شده
            </span>
          </div>

          <FormField label="دلیل حذف *" htmlFor="detach-reason">
            <Select
              instanceId="detach-reason"
              options={DETACH_REASON_OPTIONS.map((r) => ({ value: r.value, label: r.label }))}
              value={DETACH_REASON_OPTIONS.find((r) => r.value === detachReason) ? { value: detachReason, label: DETACH_REASON_OPTIONS.find((r) => r.value === detachReason)!.label } : null}
              onChange={(opt) => setDetachReason(opt ? opt.value : "")}
              placeholder="انتخاب کنید..."
            />
          </FormField>

          <FormField label="توضیحات تکمیلی">
            <Textarea id="detach-notes" rows={3} placeholder="توضیح دهید چرا اتصال کالا از این تأمین‌کننده برداشته می‌شود." value={detachNotes} onChange={(e) => setDetachNotes(e.target.value)} />
          </FormField>

          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setDetachModalOpen(false)}>انصراف</Button>
            <Button type="button" onClick={confirmDetach} disabled={!detachReason}>تایید</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}