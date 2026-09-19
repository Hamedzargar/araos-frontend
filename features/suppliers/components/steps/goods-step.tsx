"use client";

import { useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";
import { UseFormReturn, useFieldArray } from "react-hook-form";
import {
  SupplierFormValues,
  WORK_AREA_OPTIONS,
  DETACH_REASON_OPTIONS,
} from "../../schemas/supplier.schema";
import { SupplierConnectedGoods } from "../../types/supplier.types";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { useDebouncedValue } from "@/features/data-table";
import { useProducts } from "@/features/products/hooks/use-products";
import { cn } from "@/lib/utils";

interface GoodsStepProps {
  formMethods: UseFormReturn<SupplierFormValues>;
}

export function GoodsStep({ formMethods }: GoodsStepProps) {
  const { control, setValue, watch, getValues } = formMethods;
  const workAreas = useFieldArray<SupplierFormValues, "work_areas", "key">({ control, name: "work_areas" });
  const goods = useFieldArray<SupplierFormValues, "connected_goods", "key">({ control, name: "connected_goods" });

  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [areaName, setAreaName] = useState("");
  const [areaDescription, setAreaDescription] = useState("");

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

  const toggleTag = (
    areaIndex: number,
    group: "main_areas" | "sub_areas",
    tag: string
  ) => {
    const current = watch(`work_areas.${areaIndex}.${group}`) ?? [];
    const updated = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    setValue(`work_areas.${areaIndex}.${group}`, updated, { shouldDirty: true });
  };

  const confirmAddArea = () => {
    if (!areaName.trim()) return;
    workAreas.append({ name: areaName.trim(), description: areaDescription.trim() || undefined, main_areas: [], sub_areas: [] });
    setAreaModalOpen(false);
    setAreaName("");
    setAreaDescription("");
  };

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
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">حوزه کاری و کالاهای متصل</h3>
          <Button type="button" variant="primary" size="sm" onClick={() => setAreaModalOpen(true)}>
            <Plus className="h-4 w-4" />
            افزودن حوزه
          </Button>
        </div>

        {workAreas.fields.length === 0 ? (
          <p className="py-4 text-center text-xs text-gray-400">هنوز حوزه‌ای اضافه نشده است.</p>
        ) : (
          <div className="space-y-4">
            {workAreas.fields.map((field, areaIndex) => (
              <div key={field.id} className="rounded-lg border border-gray-100 bg-gray-50/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {watch(`work_areas.${areaIndex}.name`)}
                  </p>
                  <button
                    type="button"
                    onClick={() => workAreas.remove(areaIndex)}
                    className="text-gray-400 hover:text-red-500"
                    aria-label="حذف حوزه"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {( ["main_areas", "sub_areas"] as const ).map((group) => (
                  <div key={group} className="mb-2">
                    <p className="mb-1 text-xs text-gray-500">
                      {group === "main_areas" ? "حوزه کاری اصلی" : "حوزه کاری فرعی"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {WORK_AREA_OPTIONS.map((tag) => {
                        const selected = (watch(`work_areas.${areaIndex}.${group}`) ?? []).includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(areaIndex, group, tag)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                              selected
                                ? "border-blue-700 bg-blue-700 text-white"
                                : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                            )}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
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
          className="w-full rounded-xl border-2 border-dashed border-gray-300 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <Plus className="h-4 w-4" />
          اتصال کالای جدید
        </button>
      </div>

      {/* Modal 1: Add Area */}
      <Modal open={areaModalOpen} onClose={() => setAreaModalOpen(false)} title="افزودن حوزه جدید">
        <div className="space-y-4">
          <FormField label="عنوان حوزه پیشنهادی *" htmlFor="area-name">
            <Input id="area-name" placeholder="مثال: صنایع دستی" value={areaName} onChange={(e) => setAreaName(e.target.value)} />
          </FormField>
          <FormField label="توضیح کاربرد" htmlFor="area-desc">
            <Textarea id="area-desc" rows={3} placeholder="این حوزه برای چه نوع کالاها یا درخواست‌هایی لازم است؟" value={areaDescription} onChange={(e) => setAreaDescription(e.target.value)} />
          </FormField>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setAreaModalOpen(false)}>انصراف</Button>
            <Button type="button" onClick={confirmAddArea}>تایید</Button>
          </div>
        </div>
      </Modal>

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