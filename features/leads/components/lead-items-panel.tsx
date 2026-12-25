"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import {
  useSaleBundles,
  useSalePriceProducts,
} from "@/features/price-inquiries/hooks/use-price-inquiries";
import {
  DATA_ENTRY_STATUSES,
  LEAD_ITEM_COMPONENT_STATUSES,
  LEAD_ITEM_STATUSES,
  LEAD_ITEM_TYPES,
  enumLabel,
} from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useLeadItemMutations, useLeadItems, useLeadMutations, useLeadRejectionReasons } from "../hooks/use-leads";
import type { LeadItem } from "../types";

const STATUS_TONES: Record<
  string,
  "gray" | "blue" | "green" | "amber" | "red"
> = {
  draft: "gray",
  pending_price: "amber",
  priced: "green",
  awaiting_data_entry: "blue",
  awaiting_supply_price: "amber",
  ready: "green",
  cancelled: "red",
  expired: "red",
};

function ItemStatusBadge({ status }: { status?: string | null }) {
  return (
    <Badge tone={STATUS_TONES[status ?? ""] ?? "gray"}>
      {enumLabel(LEAD_ITEM_STATUSES, status)}
    </Badge>
  );
}

function itemName(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.name ?? `محصول #${item.id}`;
  if (item.type === "custom_product")
    return item.custom_name ?? `کالای سفارشی #${item.id}`;
  if (item.type === "blueroom") return "بلو‌روم";
  return item.product?.name ?? `کالا #${item.id}`;
}

function itemImage(item: LeadItem) {
  if (item.type === "bundle") return item.bundle?.featured_image ?? null;
  if (item.type === "custom_product") return item.custom_photo_url ?? null;
  return item.product?.featured_image ?? null;
}

function ItemQuantity({
  item,
  onUpdate,
}: {
  item: LeadItem;
  onUpdate: (quantity: number) => void;
}) {
  const [value, setValue] = useState(item.quantity);

  return (
    <QuantityStepper
      value={value}
      onChange={(next) => {
        setValue(next);
        if (next !== item.quantity) onUpdate(next);
      }}
    />
  );
}

interface SelectedItem {
  key: string;
  type: "product" | "bundle";
  id: number;
  name: string;
  image?: string | null;
  quantity: number;
}

interface CustomRow {
  name: string;
  photo: MediaItem | null;
  quantity: number;
}

const PICKER_TABS = [
  { key: "product", label: "کالا" },
  { key: "bundle", label: "محصول" },
] as const;

const INFO_CORRECT_OPTIONS = [
  { value: "yes", label: "بله" },
  { value: "no", label: "خیر" },
] as const;

export function LeadItemsPanel({
  leadId,
  onProceeded,
  note,
  onNoteChange,
}: {
  leadId: number;
  onProceeded?: (discrepancy: {
    information_discrepancy: boolean;
    information_discrepancy_notes: string | null;
  }) => void;
  note?: string;
  onNoteChange?: (value: string) => void;
}) {
  const { data, isLoading } = useLeadItems(leadId);
  const { createItem, updateItem, deleteItem, proceedItems, syncItem } =
    useLeadItemMutations(leadId);
  const { advanceLead } = useLeadMutations();
  const { data: reasons } = useLeadRejectionReasons("lead_not_interested");
  const { data: productsData } = useSalePriceProducts({ per_page: 100 });
  const { data: bundlesData } = useSaleBundles({ per_page: 100 });

  const [rejectReasonId, setRejectReasonId] = useState<number | null>(null);
  const [rejectNotes, setRejectNotes] = useState("");

  const [infoCorrect, setInfoCorrect] = useState<"yes" | "no" | null>(null);
  const [discrepancyNotes, setDiscrepancyNotes] = useState("");
  const [gateAnswered, setGateAnswered] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<"product" | "bundle">("product");
  const [selected, setSelected] = useState<SelectedItem[]>([]);

  const [customOpen, setCustomOpen] = useState(false);
  const [customRows, setCustomRows] = useState<CustomRow[]>([
    { name: "", photo: null, quantity: 1 },
  ]);

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const summary = data?.summary;
  const products = productsData?.data ?? [];
  const bundles = bundlesData?.data ?? [];

  const isSelected = (type: "product" | "bundle", id: number) =>
    selected.some((s) => s.type === type && s.id === id);

  const addSelected = (item: SelectedItem) => {
    setSelected((prev) =>
      prev.some((s) => s.key === item.key) ? prev : [...prev, item]
    );
  };

  const removeSelected = (key: string) =>
    setSelected((prev) => prev.filter((s) => s.key !== key));

  const updateSelectedQty = (key: string, quantity: number) =>
    setSelected((prev) =>
      prev.map((s) => (s.key === key ? { ...s, quantity } : s))
    );

  const addAllSelected = () => {
    if (selected.length === 0) return;
    selected.forEach((s) => {
      createItem.mutate(
        {
          type: s.type,
          quantity: s.quantity,
          product_id: s.type === "product" ? s.id : undefined,
          bundle_id: s.type === "bundle" ? s.id : undefined,
        },
        {
          onError: () => toast.error(`خطا در افزودن ${s.name}`),
        }
      );
    });
    toast.success("کالا/محصولات انتخاب‌شده افزوده شدند");
    setSelected([]);
    setPickerOpen(false);
  };

  const addCustomRow = () =>
    setCustomRows((rows) => [
      ...rows,
      { name: "", photo: null, quantity: 1 },
    ]);

  const removeCustomRow = (index: number) =>
    setCustomRows((rows) => rows.filter((_, i) => i !== index));

  const updateCustomRow = (index: number, patch: Partial<CustomRow>) =>
    setCustomRows((rows) =>
      rows.map((r, i) => (i === index ? { ...r, ...patch } : r))
    );

  const addAllCustom = () => {
    const valid = customRows.filter((r) => r.name.trim() && r.photo);
    if (valid.length === 0) {
      toast.error("حداقل یک ردیف با نام و تصویر الزامی است");
      return;
    }
    valid.forEach((r) => {
      createItem.mutate(
        {
          type: "custom_product",
          quantity: r.quantity,
          custom_name: r.name.trim(),
          custom_photo_media_id: r.photo?.id,
        },
        {
          onError: () => toast.error(`خطا در افزودن ${r.name}`),
        }
      );
    });
    toast.success("کالاهای سفارشی افزوده شدند");
    setCustomRows([{ name: "", photo: null, quantity: 1 }]);
    setCustomOpen(false);
  };

  const handleProceed = () => {
    if (!infoCorrect) {
      toast.error("لطفاً به سؤال صحت اطلاعات پاسخ دهید");
      return;
    }
    if (infoCorrect === "no" && !discrepancyNotes.trim()) {
      toast.error("توضیحات مغایرت الزامی است");
      return;
    }
    if (!note?.trim()) {
      toast.error("یادداشت الزامی است");
      return;
    }
    proceedItems.mutate(undefined, {
      onSuccess: (res) => {
        toast.success(
          `ثبت شد: ${res.price_inquiries} استعلام کالا و ${res.data_entry_requests} درخواست ورود اطلاعات`
        );
        onProceeded?.({
          information_discrepancy: infoCorrect === "no",
          information_discrepancy_notes:
            infoCorrect === "no" ? discrepancyNotes.trim() : null,
        });
      },
      onError: () => toast.error("خطا در پردازش کالا/محصولات"),
    });
  };

  const handleGateNext = () => {
    if (!infoCorrect) {
      toast.error("لطفاً به سؤال صحت اطلاعات پاسخ دهید");
      return;
    }
    if (infoCorrect === "no" && !discrepancyNotes.trim()) {
      toast.error("توضیحات مغایرت الزامی است");
      return;
    }
    setGateAnswered(true);
  };

  if (!gateAnswered) {
    return (
      <div className="space-y-4">
        <SectionCard title="بررسی صحت اطلاعات">
          <div className="space-y-3">
            <FormField label="آیا اطلاعاتی که به دست شما رسیده صحیح است؟ *">
              <SegmentedControl
                options={INFO_CORRECT_OPTIONS}
                value={infoCorrect}
                onChange={setInfoCorrect}
              />
            </FormField>
            {infoCorrect === "no" && (
              <FormField label="توضیحات مغایرت *">
                <Textarea
                  rows={3}
                  maxLength={2000}
                  placeholder="مغایرت اطلاعات را توضیح دهید..."
                  value={discrepancyNotes}
                  onChange={(e) => setDiscrepancyNotes(e.target.value)}
                />
              </FormField>
            )}
            <div className="flex justify-end">
              <Button variant="primary" onClick={handleGateNext}>
                ادامه
              </Button>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs">
        <span className="text-gray-700">
          صحت اطلاعات:{" "}
          {infoCorrect === "no" ? "مغایرت ثبت شد" : "تایید شد"}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setGateAnswered(false)}
        >
          ویرایش
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard label="کالاها" value={summary?.products ?? 0} />
        <StatCard label="محصولات" value={summary?.bundles ?? 0} tone="blue" />
        <StatCard
          label="سفارشی"
          value={summary?.custom_products ?? 0}
          tone="amber"
        />
        <StatCard
          label="در انتظار قیمت"
          value={summary?.pending_price ?? 0}
          tone="amber"
        />
        <StatCard
          label="در انتظار اطلاعات"
          value={summary?.awaiting_data_entry ?? 0}
          tone="red"
        />
      </div>

      <SectionCard title="افزودن کالا/محصول">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => setPickerOpen(true)}>
            <Plus className="h-4 w-4" />
            افزودن کالا/محصول
          </Button>
          <Button variant="outline" onClick={() => setCustomOpen(true)}>
            <Plus className="h-4 w-4" />
            افزودن کالای سفارشی
          </Button>
          <Button variant="outline" disabled>
            بلو‌روم
            <Badge tone="blue">به زودی</Badge>
          </Button>
        </div>
      </SectionCard>

      {items.length === 0 && (
        <SectionCard title="عدم علاقه مشتری به کالا/محصولات">
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              اگر مشتری به کالا/محصولات علاقه‌ای ندارد، دلیل آن را انتخاب کنید.
            </p>
            <FormField label="دلیل عدم علاقه">
              <Select
                instanceId="lead-not-interested-reason"
                isClearable
                placeholder="انتخاب دلیل..."
                options={(reasons ?? []).map((r) => ({
                  value: r.id,
                  label: r.title,
                }))}
                value={
                  (reasons ?? [])
                    .map((r) => ({ value: r.id, label: r.title }))
                    .find((o) => o.value === rejectReasonId) ?? null
                }
                onChange={(opt) => setRejectReasonId(opt?.value ?? null)}
              />
            </FormField>
            <FormField label="توضیحات *">
              <Textarea
                rows={2}
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
              />
            </FormField>
            <div className="flex justify-end">
              <Button
                variant="danger"
                onClick={() => {
                  if (!rejectReasonId) {
                    toast.error("دلیل عدم علاقه الزامی است");
                    return;
                  }
                  if (!rejectNotes.trim()) {
                    toast.error("توضیحات الزامی است");
                    return;
                  }
                  if (!infoCorrect) {
                    toast.error("لطفاً به سؤال صحت اطلاعات پاسخ دهید");
                    return;
                  }
                  if (infoCorrect === "no" && !discrepancyNotes.trim()) {
                    toast.error("توضیحات مغایرت الزامی است");
                    return;
                  }
                  advanceLead.mutate(
                    {
                      id: leadId,
                      payload: {
                        not_interested_reason_id: rejectReasonId,
                        not_interested_notes: rejectNotes.trim(),
                        information_discrepancy: infoCorrect === "no",
                        information_discrepancy_notes:
                          infoCorrect === "no"
                            ? discrepancyNotes.trim()
                            : null,
                      },
                    },
                    {
                      onSuccess: () => toast.success("عدم علاقه مشتری به کالا/محصولات ثبت شد"),
                      onError: () => toast.error("خطا در ثبت عدم علاقه"),
                    }
                  );
                }}
                disabled={advanceLead.isPending}
              >
                ثبت عدم علاقه
              </Button>
            </div>
          </div>
        </SectionCard>
      )}

      <FormField label="یادداشت *">
        <Textarea
          rows={3}
          placeholder="یادداشت مربوط به کالاها/محصولات..."
          value={note ?? ""}
          onChange={(e) => onNoteChange?.(e.target.value)}
        />
      </FormField>

      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={handleProceed}
          disabled={proceedItems.isPending || items.length === 0}
        >
          {proceedItems.isPending ? "در حال پردازش..." : "ثبت و پردازش کالا/محصولات"}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          کالا/محصولی ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="space-y-3 rounded-xl border border-gray-200 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-[10px] text-gray-400">
                    {itemImage(item) ? (
                      <MediaImage
                        src={itemImage(item) as string}
                        alt={itemName(item)}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-center">
                        {enumLabel(LEAD_ITEM_TYPES, item.type)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {itemName(item)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {enumLabel(LEAD_ITEM_TYPES, item.type)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <label className="text-xs text-gray-500">تعداد:</label>
                      <ItemQuantity
                        item={item}
                        onUpdate={(quantity) =>
                          updateItem.mutate(
                            { itemId: item.id, payload: { quantity } },
                            {
                              onSuccess: () =>
                                toast.success("تعداد به‌روزرسانی شد"),
                              onError: () => toast.error("خطا در به‌روزرسانی"),
                            }
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.status !== "draft" &&
                    !(item.type === "bundle" && item.status === "pending_price") && (
                      <ItemStatusBadge status={item.status} />
                    )}
                  {item.status !== "draft" &&
                    item.price_status &&
                    !(
                      item.type === "bundle" &&
                      item.price_status === "pending_price"
                    ) && (
                      <Badge tone={STATUS_TONES[item.price_status] ?? "gray"}>
                        {enumLabel(
                          LEAD_ITEM_COMPONENT_STATUSES,
                          item.price_status
                        )}
                      </Badge>
                    )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-gray-300"
                    onClick={() =>
                      syncItem.mutate(item.id, {
                        onSuccess: () => toast.success("همگام‌سازی انجام شد"),
                        onError: () => toast.error("خطا در همگام‌سازی"),
                      })
                    }
                    disabled={syncItem.isPending}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-red-200 text-red-600"
                    onClick={() =>
                      deleteItem.mutate(item.id, {
                        onSuccess: () => toast.success("کالا/محصول حذف شد"),
                        onError: () => toast.error("خطا در حذف کالا/محصول"),
                      })
                    }
                    disabled={deleteItem.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {item.components && item.components.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-gray-50 p-3">
                  <span className="text-xs font-medium text-gray-600">
                    اجزا:
                  </span>
                  {item.components.map((component) => (
                    <span
                      key={component.id}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700"
                    >
                      {component.product?.featured_image && (
                        <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full">
                          <MediaImage
                            src={component.product.featured_image}
                            alt={component.product.name}
                            fill
                            sizes="16px"
                            className="object-cover"
                          />
                        </span>
                      )}
                      {component.product?.name ?? `#${component.id}`} ×{" "}
                      {component.quantity}
                      {component.status !== "pending_price" && (
                        <Badge tone={STATUS_TONES[component.status] ?? "gray"}>
                          {enumLabel(
                            LEAD_ITEM_COMPONENT_STATUSES,
                            component.status
                          )}
                        </Badge>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {item.data_entry_request && (
                <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
                  <span>
                    درخواست ورود اطلاعات: {item.data_entry_request.name}
                  </span>
                  <Badge tone="blue">
                    {enumLabel(
                      DATA_ENTRY_STATUSES,
                      item.data_entry_request.status
                    )}
                  </Badge>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Custom product modal */}
      <Modal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        title="افزودن کالای سفارشی"
        size="lg"
      >
        <div className="space-y-3">
          {customRows.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3 sm:grid-cols-[1fr_auto_auto]"
            >
              <FormField label="نام کالای سفارشی *">
                <Input
                  value={row.name}
                  onChange={(e) =>
                    updateCustomRow(index, { name: e.target.value })
                  }
                />
              </FormField>
              <FormField label="تعداد">
                <Input
                  type="number"
                  dir="ltr"
                  min={1}
                  value={row.quantity}
                  onChange={(e) =>
                    updateCustomRow(index, {
                      quantity: Number(e.target.value) || 1,
                    })
                  }
                  className="w-24"
                />
              </FormField>
              <div className="flex items-end gap-2">
                <FormField label="تصویر *">
                  <MediaUploader
                    value={row.photo}
                    onSuccess={(media) =>
                      updateCustomRow(index, { photo: media as MediaItem })
                    }
                    onRemove={() => updateCustomRow(index, { photo: null })}
                  />
                </FormField>
                {customRows.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mb-1 border border-red-200 text-red-600"
                    onClick={() => removeCustomRow(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap justify-between gap-2 border-t border-gray-200 pt-3">
            <Button variant="outline" size="sm" onClick={addCustomRow}>
              <Plus className="h-4 w-4" />
              افزودن ردیف
            </Button>
            <Button
              variant="primary"
              onClick={addAllCustom}
              disabled={createItem.isPending}
            >
              افزودن همه
            </Button>
          </div>
        </div>
      </Modal>

      {/* Product / bundle picker modal */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="افزودن کالا/محصول"
        size="full"
      >
        <div className="flex h-full flex-col gap-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
            <p className="mb-2 text-sm font-semibold text-gray-900">
              کالاها/محصولات انتخاب شده
            </p>
            {selected.length === 0 ? (
              <p className="text-xs text-gray-500">
                هنوز چیزی انتخاب نشده است.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selected.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs"
                  >
                    <span>{s.name}</span>
                    <Input
                      type="number"
                      dir="ltr"
                      min={1}
                      value={s.quantity}
                      onChange={(e) =>
                        updateSelectedQty(
                          s.key,
                          Number(e.target.value) || 1
                        )
                      }
                      className="w-16 p-1 text-center"
                    />
                    <button
                      type="button"
                      onClick={() => removeSelected(s.key)}
                      className="text-red-500 hover:text-red-700"
                      aria-label="حذف"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Tabs
            items={PICKER_TABS}
            value={pickerTab}
            onChange={(key) => setPickerTab(key)}
          />

          <div className="flex-1 overflow-y-auto">
            {pickerTab === "product" ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4"
                  >
                    {/* sady: نسبت تصویر 1:1 (مربع) */}
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs text-gray-400">
                      {p.featured_image ? (
                        <MediaImage
                          src={p.featured_image}
                          alt={p.name}
                          fill
                          sizes="320px"
                          className="object-cover"
                        />
                      ) : (
                        "تصویر کالا"
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">
                        {p.name}
                      </h3>
                      <div
                        className="font-mono text-[10px] text-gray-500"
                        dir="ltr"
                      >
                        {p.sku ?? "—"}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {p.category && (
                          <Badge tone="gray">{p.category.name}</Badge>
                        )}
                        {p.color && <Badge tone="gray">{p.color.name}</Badge>}
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-2 text-center text-[11px] text-gray-800">
                      قیمت:{" "}
                      {p.display_price != null
                        ? `${formatPrice(p.display_price)} ریال`
                        : "ثبت نشده"}
                    </div>
                    <Button
                      variant={isSelected("product", p.id) ? "ghost" : "primary"}
                      size="sm"
                      onClick={() =>
                        addSelected({
                          key: `product-${p.id}`,
                          type: "product",
                          id: p.id,
                          name: p.name,
                          image: p.featured_image,
                          quantity: 1,
                        })
                      }
                      disabled={isSelected("product", p.id)}
                    >
                      {isSelected("product", p.id) ? "افزوده شد" : "افزودن"}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {bundles.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4"
                  >
                    {/* sady: نسبت تصویر 1:1 (مربع) */}
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs text-gray-400">
                      {b.featured_image ? (
                        <MediaImage
                          src={b.featured_image}
                          alt={b.name}
                          fill
                          sizes="320px"
                          className="object-cover"
                        />
                      ) : (
                        "تصویر محصول"
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">
                        {b.name}
                      </h3>
                      {b.bundle_type_label && (
                        <Badge tone="gray">{b.bundle_type_label}</Badge>
                      )}
                      <div className="mt-1 text-[11px] text-gray-500">
                        حداقل سفارش:{" "}
                        {b.minimum_order_quantity ??
                          b.moq?.level_one ??
                          "—"}
                      </div>
                    </div>
                    <Button
                      variant={isSelected("bundle", b.id) ? "ghost" : "primary"}
                      size="sm"
                      onClick={() =>
                        addSelected({
                          key: `bundle-${b.id}`,
                          type: "bundle",
                          id: b.id,
                          name: b.name,
                          image: b.featured_image,
                          quantity: b.minimum_order_quantity ?? 1,
                        })
                      }
                      disabled={isSelected("bundle", b.id)}
                    >
                      {isSelected("bundle", b.id) ? "افزوده شد" : "افزودن"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-gray-200 pt-3">
            <Button
              variant="primary"
              onClick={addAllSelected}
              disabled={selected.length === 0 || createItem.isPending}
            >
              افزودن همه
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
