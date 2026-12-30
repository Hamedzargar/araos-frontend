"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Boxes, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs } from "@/components/ui/tabs";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import type { BomItem } from "@/features/bundles/types/bundle.types";
import type { MediaItem } from "@/features/media/types";
import {
  useInfiniteSaleBundles,
  useInfiniteSalePriceProducts,
} from "@/features/price-inquiries/hooks/use-price-inquiries";
import {
  LEAD_ITEM_COMPONENT_STATUSES,
  LEAD_ITEM_STATUSES,
  LEAD_ITEM_TYPES,
  enumLabel,
} from "@/lib/enums";
import { formatPrice } from "@/lib/utils";
import { useLeadItemMutations, useLeadItems } from "../hooks/use-leads";
import type { LeadItem } from "../types";

const STATUS_TONES: Record<
  string,
  "gray" | "blue" | "green" | "amber" | "red"
> = {
  draft: "gray",
  pending_price: "blue",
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
    return item.custom_name ?? `کالای جدید #${item.id}`;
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
      // sady: بعد از استعلام، تعداد قفل می‌شود
      disabled={item.status !== "draft"}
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
  // sady: انتخاب کالای جایگزین و خلاصه آن برای نمایش روی چیپ انتخاب‌شده
  selections?: {
    alternatives: Array<{ bundle_bom_item_id: number; product_id: number }>;
  };
  selectionSummary?: string[];
}

// sady: جمع‌آوری بازگشتی گره‌های دارای کالای جایگزین در BOM محصول
function collectAlternativeNodes(nodes: BomItem[], acc: BomItem[] = []): BomItem[] {
  for (const node of nodes) {
    if (
      node.change_type === "alternative" &&
      node.id != null &&
      (node.alternatives?.length ?? 0) > 0
    ) {
      acc.push(node);
    }
    if (node.children?.length) collectAlternativeNodes(node.children, acc);
  }
  return acc;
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

// sady: آیتم دارای قیمت = قیمت فروش یا قیمت تامین دارد
const hasAnyPrice = (item: LeadItem) =>
  item.sale_unit_price != null || item.approved_unit_price != null;

// sady: در انتظار قیمت تامین = هنوز هیچ قیمتی ندارد و وضعیتش در انتظار قیمت است
const isWaitingSupplyPrice = (item: LeadItem) =>
  !hasAnyPrice(item) &&
  (item.status === "pending_price" || item.status === "awaiting_supply_price");

export function LeadItemsPanel({
  leadId,
  informationDiscrepancy = false,
  informationDiscrepancyNotes = null,
}: {
  leadId: number;
  informationDiscrepancy?: boolean;
  informationDiscrepancyNotes?: string | null;
}) {
  const { data, isLoading } = useLeadItems(leadId);
  const { createItem, updateItem, deleteItem, syncItem } =
    useLeadItemMutations(leadId);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<"product" | "bundle">("product");
  const [pickerSearch, setPickerSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState<SelectedItem[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // sady: بررسی وجود کالای جایگزین هنگام افزودن محصول
  const [checkBundleId, setCheckBundleId] = useState<number | null>(null);
  const { data: checkBundle } = useBundle(checkBundleId ?? 0);
  // sady: مرحله انتخاب کالای جایگزین داخل مودال
  const [configBundleId, setConfigBundleId] = useState<number | null>(null);
  const { data: configBundle, isLoading: configBundleLoading } = useBundle(
    configBundleId ?? 0
  );
  const [alternativeChoices, setAlternativeChoices] = useState<
    Record<number, number>
  >({});
  const [configQuantity, setConfigQuantity] = useState(1);

  // sady: جست‌وجوی با تاخیر برای کاهش بار سرور
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(pickerSearch.trim()),
      400
    );
    return () => clearTimeout(timer);
  }, [pickerSearch]);

  useEffect(() => {
    if (!pickerOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPickerSearch("");
      setDebouncedSearch("");
      setConfigBundleId(null);
      setCheckBundleId(null);
    }
  }, [pickerOpen]);

  // sady: لود تدریجی فقط وقتی مودال باز است و تب مربوطه فعال است
  const productsQuery = useInfiniteSalePriceProducts(
    { search: debouncedSearch || undefined, per_page: 20 },
    pickerOpen && pickerTab === "product"
  );
  const bundlesQuery = useInfiniteSaleBundles(
    { search: debouncedSearch || undefined, per_page: 20 },
    pickerOpen && pickerTab === "bundle"
  );
  const activeQuery = pickerTab === "product" ? productsQuery : bundlesQuery;

  // sady: با اسکرول به انتهای لیست، صفحه بعد لود می‌شود
  useEffect(() => {
    if (!pickerOpen) return;
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          activeQuery.hasNextPage &&
          !activeQuery.isFetchingNextPage
        ) {
          activeQuery.fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    pickerOpen,
    pickerTab,
    debouncedSearch,
    activeQuery.hasNextPage,
    activeQuery.isFetchingNextPage,
    activeQuery.fetchNextPage,
  ]);

  // sady: فیلتر لیست علاقه‌مندی‌ها با کلیک روی کارت‌های آماری
  const [itemFilter, setItemFilter] = useState<
    "bundle" | "product" | "custom_product" | "pending_price" | "priced" | "awaiting_data_entry" | null
  >(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [customRows, setCustomRows] = useState<CustomRow[]>([
    { name: "", photo: null, quantity: 1 },
  ]);

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const filteredItems = useMemo(() => {
    if (!itemFilter) return items;
    if (itemFilter === "priced") {
      return items.filter((item) => hasAnyPrice(item));
    }
    if (itemFilter === "pending_price") {
      return items.filter((item) => isWaitingSupplyPrice(item));
    }
    if (itemFilter === "awaiting_data_entry") {
      return items.filter((item) => item.status === itemFilter);
    }
    return items.filter((item) => item.type === itemFilter);
  }, [items, itemFilter]);
  const summary = data?.summary;
  // sady: شمارش کارت «قیمت دارد» هم‌راستا با فیلتر
  const pricedCount = useMemo(
    () => items.filter((item) => hasAnyPrice(item)).length,
    [items]
  );
  // sady: شمارش کارت «در انتظار قیمت تامین» هم‌راستا با فیلتر
  const waitingPriceCount = useMemo(
    () => items.filter((item) => isWaitingSupplyPrice(item)).length,
    [items]
  );
  const products = useMemo(
    () => productsQuery.data?.pages.flatMap((page) => page.data ?? []) ?? [],
    [productsQuery.data]
  );
  const bundles = useMemo(
    () => bundlesQuery.data?.pages.flatMap((page) => page.data ?? []) ?? [],
    [bundlesQuery.data]
  );

  const isSelected = (type: "product" | "bundle", id: number) =>
    selected.some((s) => s.type === type && s.id === id);

  const addSelected = (item: SelectedItem) => {
    setSelected((prev) =>
      prev.some((s) => s.key === item.key) ? prev : [...prev, item]
    );
  };

  // sady: اگر محصول کالای جایگزین دارد مرحله انتخاب باز شود، وگرنه مستقیم اضافه شود
  useEffect(() => {
    if (!checkBundleId || !checkBundle || checkBundle.id !== checkBundleId) {
      return;
    }
    const altNodes = collectAlternativeNodes(checkBundle.bom ?? []);
    const listed = bundles.find((b) => b.id === checkBundleId);
    if (altNodes.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConfigBundleId(checkBundleId);
    } else if (listed) {
      addSelected({
        key: `bundle-${listed.id}`,
        type: "bundle",
        id: listed.id,
        name: listed.name,
        image: listed.featured_image,
        quantity: listed.minimum_order_quantity ?? 1,
      });
    }
    setCheckBundleId(null);
  }, [checkBundle, checkBundleId, bundles]);

  // sady: مقداردهی اولیه انتخاب‌ها و تعداد در مرحله انتخاب جایگزین
  useEffect(() => {
    if (!configBundle || configBundle.id !== configBundleId) return;
    const altNodes = collectAlternativeNodes(configBundle.bom ?? []);
    const defaults: Record<number, number> = {};
    altNodes.forEach((node) => {
      if (node.id != null) defaults[node.id] = node.product_id;
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAlternativeChoices(defaults);
    setConfigQuantity(
      configBundle.moq?.level_one ??
        configBundle.minimum_order_quantity ??
        1
    );
  }, [configBundle, configBundleId]);

  const configAltNodes = useMemo(
    () => collectAlternativeNodes(configBundle?.bom ?? []),
    [configBundle]
  );

  const confirmBundleConfig = () => {
    if (!configBundle) return;
    const alternatives = configAltNodes
      .filter((node) => {
        const chosen = alternativeChoices[node.id as number];
        return node.id != null && chosen != null && chosen !== node.product_id;
      })
      .map((node) => ({
        bundle_bom_item_id: node.id as number,
        product_id: alternativeChoices[node.id as number],
      }));
    const summary = alternatives.map((alt) => {
      const node = configAltNodes.find((n) => n.id === alt.bundle_bom_item_id);
      const chosenName =
        node?.alternatives?.find((a) => a.product_id === alt.product_id)
          ?.product?.name ?? `#${alt.product_id}`;
      return `جایگزین: ${chosenName}`;
    });
    addSelected({
      key: `bundle-${configBundle.id}`,
      type: "bundle",
      id: configBundle.id,
      name: configBundle.name,
      image: configBundle.featured_image,
      quantity: configQuantity,
      selections: { alternatives },
      selectionSummary: summary,
    });
    setConfigBundleId(null);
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
          selections: s.selections,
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

  return (
    <div className="space-y-4">
      {/* sady: کارت‌های آماری کلیک‌پذیر برای فیلتر لیست علاقه‌مندی‌ها */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <StatCard
          label="همه"
          value={items.length}
          active={itemFilter === null}
          onClick={() => setItemFilter(null)}
        />
        <StatCard
          label="محصولات"
          value={summary?.bundles ?? 0}
          tone="sky"
          active={itemFilter === "bundle"}
          onClick={() => setItemFilter((prev) => (prev === "bundle" ? null : "bundle"))}
        />
        <StatCard
          label="کالاها"
          value={summary?.products ?? 0}
          tone="blue"
          active={itemFilter === "product"}
          onClick={() => setItemFilter((prev) => (prev === "product" ? null : "product"))}
        />
        <StatCard
          label="کالاهای جدید"
          value={summary?.custom_products ?? 0}
          tone="purple"
          active={itemFilter === "custom_product"}
          onClick={() => setItemFilter((prev) => (prev === "custom_product" ? null : "custom_product"))}
        />
        <StatCard
          label="در انتظار قیمت تامین"
          value={waitingPriceCount}
          tone="amber"
          active={itemFilter === "pending_price"}
          onClick={() => setItemFilter((prev) => (prev === "pending_price" ? null : "pending_price"))}
        />
        <StatCard
          label="قیمت دارد"
          value={pricedCount}
          tone="green"
          active={itemFilter === "priced"}
          onClick={() => setItemFilter((prev) => (prev === "priced" ? null : "priced"))}
        />
        <StatCard
          label="در انتظار ورود اطلاعات"
          value={summary?.awaiting_data_entry ?? 0}
          tone="red"
          active={itemFilter === "awaiting_data_entry"}
          onClick={() => setItemFilter((prev) => (prev === "awaiting_data_entry" ? null : "awaiting_data_entry"))}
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
            کالای جدید
          </Button>
          <Button variant="outline" disabled>
            بلو‌روم
            <Badge tone="blue">به زودی</Badge>
          </Button>
        </div>
      </SectionCard>

      {/* sady: لیست علاقه‌مندی‌ها */}
      <SectionCard title="لیست علاقه‌مندی‌ها">
      {isLoading ? (
        <div className="flex h-32 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : filteredItems.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          {items.length === 0
            ? "کالا/محصولی ثبت نشده است."
            : "موردی با این فیلتر یافت نشد."}
        </p>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const saleUnit = item.sale_unit_price ?? null;
            const supplierUnit = item.approved_unit_price ?? null;
            const hasSale = saleUnit != null;
            const hasSupplier = !hasSale && supplierUnit != null;
            const displayUnit = hasSale ? saleUnit : supplierUnit;
            const displayTotal = hasSale
              ? item.sale_total_price
              : item.approved_total_price;
            return (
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
                  {/* sady: بج بر اساس وجود قیمت فروش/قیمت تامین */}
                  {item.status !== "draft" && hasSale && (
                    <Badge tone="green">قیمت مورد تایید این است</Badge>
                  )}
                  {item.status !== "draft" && !hasSale && hasSupplier && (
                    <Badge tone="blue">قیمت استعلام</Badge>
                  )}
                  {item.status !== "draft" && !hasSale && !hasSupplier &&
                    !(item.type === "bundle" && item.status === "pending_price") && (
                      item.status === "pending_price" ? (
                        // sady: تا وقتی قیمت تامین نیامده، آیتم در انتظار قیمت تامین است
                        <Badge tone="amber">در انتظار قیمت تامین</Badge>
                      ) : (
                        <ItemStatusBadge status={item.status} />
                      )
                    )}
                  {item.status !== "draft" &&
                    item.price_status &&
                    item.price_status !== item.status &&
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
                  {/* sady: دکمه استعلام جای آیکون رفرش؛ فقط یک بار قابل زدن است */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-main-300 text-main-700"
                    onClick={() => {
                      if (
                        !confirm(
                          "آیا مطمئن هستید که می‌خواهید استعلام بگیرید؟"
                        )
                      ) {
                        return;
                      }
                      syncItem.mutate(item.id, {
                        onSuccess: () => toast.success("استعلام ثبت شد"),
                        onError: () => toast.error("خطا در ثبت استعلام"),
                      });
                    }}
                    disabled={syncItem.isPending || item.status !== "draft"}
                  >
                    استعلام
                  </Button>
                  {/* sady: بعد از استعلام، حذف غیرفعال می‌شود */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-red-200 text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() =>
                      deleteItem.mutate(item.id, {
                        onSuccess: () => toast.success("کالا/محصول حذف شد"),
                        onError: () => toast.error("خطا در حذف کالا/محصول"),
                      })
                    }
                    disabled={
                      deleteItem.isPending || item.status !== "draft"
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* sady: اگر قیمت فروش دارد → کادر سبز «قیمت مورد تایید» */}
              {item.status !== "draft" && hasSale && displayUnit != null && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-green-50 px-3 py-2">
                  <span className="text-[11px] text-gray-500">
                    قیمت مورد تایید:
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    {formatPrice(displayUnit)} ریال
                  </span>
                  {displayTotal != null && item.quantity > 1 && (
                    <>
                      <span className="h-4 w-px bg-gray-300" />
                      <span className="text-[11px] text-gray-500">
                        جمع:{" "}
                        <span className="font-bold text-gray-900">
                          {formatPrice(displayTotal)} ریال
                        </span>
                      </span>
                    </>
                  )}
                  {item.approved_price_expires_at && (
                    <>
                      <span className="h-4 w-px bg-gray-300" />
                      <span className="text-[11px] text-gray-600">
                        اعتبار تا: {item.approved_price_expires_at}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* sady: اگر قیمت فروش ندارد ولی قیمت تامین دارد → کادر آبی «قیمت استعلام» */}
              {item.status !== "draft" && !hasSale && hasSupplier && displayUnit != null && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-blue-50 px-3 py-2">
                  <span className="text-[11px] text-blue-700">
                    قیمت استعلام:
                  </span>
                  <span className="text-sm font-bold text-blue-900">
                    {formatPrice(displayUnit)} ریال
                  </span>
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                    قیمت قطعی نیست
                  </span>
                  {displayTotal != null && item.quantity > 1 && (
                    <>
                      <span className="h-4 w-px bg-blue-200" />
                      <span className="text-[11px] text-blue-700">
                        جمع:{" "}
                        <span className="font-bold text-blue-900">
                          {formatPrice(displayTotal)} ریال
                        </span>
                      </span>
                    </>
                  )}
                  {item.approved_price_expires_at && (
                    <>
                      <span className="h-4 w-px bg-blue-200" />
                      <span className="text-[11px] text-blue-700">
                        اعتبار تا: {item.approved_price_expires_at}
                      </span>
                    </>
                  )}
                </div>
              )}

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
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}
      </SectionCard>

      {/* Custom product modal */}
      <Modal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        title="افزودن کالای جدید"
        size="lg"
      >
        <div className="space-y-3">
          {customRows.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3 sm:grid-cols-[1fr_auto_auto]"
            >
              <FormField label="نام کالای جدید *">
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

      {/* sady: مودال انتخاب کالا/محصول با ساختار کارت فروشگاه */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="افزودن کالا/محصول"
        size="xl"
      >
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          {configBundleId != null ? (
            /* sady: مرحله انتخاب کالای جایگزین محصول */
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setConfigBundleId(null)}
                  className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
                >
                  <ArrowRight className="h-4 w-4" />
                  بازگشت به لیست محصولات
                </button>
                {configBundle && (
                  <span className="truncate text-sm font-semibold text-gray-900">
                    {configBundle.name}
                  </span>
                )}
              </div>

              {configBundleLoading || !configBundle ? (
                <div className="flex h-40 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-main-500" />
                </div>
              ) : (
                <>
                  <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pl-1">
                    {configAltNodes.map((node) => {
                      const mainName =
                        node.product?.name ?? `کالا #${node.product_id}`;
                      const options = [
                        { value: node.product_id, label: `${mainName} (اصلی)` },
                        ...(node.alternatives ?? []).map((alt) => ({
                          value: alt.product_id,
                          label: alt.product?.name ?? `کالا #${alt.product_id}`,
                        })),
                      ];
                      const selectedValue =
                        alternativeChoices[node.id as number] ??
                        node.product_id;
                      return (
                        <div
                          key={node.id}
                          className="rounded-xl border border-gray-200 bg-white p-3"
                        >
                          <div className="mb-2 flex items-center gap-2">
                            {node.product?.featured_image && (
                              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-gray-100">
                                <MediaImage
                                  src={node.product.featured_image}
                                  alt={mainName}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {mainName}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                تعداد در محصول: {node.quantity} عدد · کالای
                                جایگزین دارد؛ کدام را می‌خواهید؟
                              </p>
                            </div>
                          </div>
                          <Select
                            instanceId={`lead-alt-${node.id}`}
                            options={options}
                            value={
                              options.find((o) => o.value === selectedValue) ??
                              options[0]
                            }
                            onChange={(opt) =>
                              opt &&
                              setAlternativeChoices((prev) => ({
                                ...prev,
                                [node.id as number]: Number(opt.value),
                              }))
                            }
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-3 border-t border-gray-200 pt-3">
                    <div className="w-32">
                      <label
                        htmlFor="lead-config-quantity"
                        className="mb-1 block text-xs text-gray-500"
                      >
                        تعداد سفارش
                      </label>
                      <Input
                        id="lead-config-quantity"
                        type="number"
                        dir="ltr"
                        min={1}
                        value={configQuantity}
                        onChange={(e) =>
                          setConfigQuantity(Number(e.target.value) || 1)
                        }
                        className="text-center"
                      />
                    </div>
                    <Button variant="primary" onClick={confirmBundleConfig}>
                      افزودن به لیست
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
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
                    <span>
                      {s.name}
                      {s.selectionSummary && s.selectionSummary.length > 0 && (
                        <span className="mt-0.5 block text-[10px] text-gray-500">
                          {s.selectionSummary.join("، ")}
                        </span>
                      )}
                    </span>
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

          {/* sady: جست‌وجوی کالا/محصول با تاخیر برای کاهش بار سرور */}
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder={
                pickerTab === "product"
                  ? "جست‌وجوی کالا (نام یا کد)..."
                  : "جست‌وجوی محصول..."
              }
              className="pr-9"
            />
          </div>

          <Tabs
            items={PICKER_TABS}
            value={pickerTab}
            onChange={(key) => setPickerTab(key)}
          />

          <div className="min-h-0 flex-1 overflow-y-auto pl-1">
            {activeQuery.isLoading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-main-500" />
              </div>
            ) : pickerTab === "product" ? (
              products.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-400">
                  کالایی یافت نشد.
                </p>
              ) : (
                <div className="grid grid-cols-2 items-stretch gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-main-400 hover:shadow-sm"
                    >
                      <div className="relative aspect-square overflow-hidden bg-gray-50">
                        {p.featured_image ? (
                          <MediaImage
                            src={p.featured_image}
                            alt={p.name}
                            fill
                            sizes="200px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <Boxes className="h-8 w-8" />
                          </div>
                        )}
                        {(p.category || p.color) && (
                          <div className="absolute inset-x-2 top-2 flex flex-wrap gap-1">
                            {p.category && (
                              <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 shadow-sm">
                                {p.category.name}
                              </span>
                            )}
                            {p.color && (
                              <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 shadow-sm">
                                {p.color.name}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <div className="space-y-0.5">
                          <p
                            className="truncate text-sm font-semibold text-gray-900"
                            title={p.name}
                          >
                            {p.name}
                          </p>
                          <p
                            className="font-mono text-[10px] text-gray-500"
                            dir="ltr"
                          >
                            {p.sku ?? "—"}
                          </p>
                        </div>
                        <div className="mt-auto space-y-2 border-t border-gray-100 pt-2">
                          <p className="truncate text-xs font-bold text-gray-900">
                            {p.display_price != null
                              ? `${formatPrice(p.display_price)} ریال`
                              : "قیمت ثبت نشده"}
                          </p>
                          <Button
                            variant={
                              isSelected("product", p.id) ? "ghost" : "primary"
                            }
                            size="sm"
                            className="h-7 w-full text-[11px]"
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
                            {isSelected("product", p.id)
                              ? "افزوده شد"
                              : "افزودن"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : bundles.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">
                محصولی یافت نشد.
              </p>
            ) : (
              <div className="grid grid-cols-2 items-stretch gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
                {bundles.map((b) => {
                  const price = b.price;
                  const moq =
                    b.minimum_order_quantity ?? b.moq?.level_one ?? null;
                  const tags = b.tags ?? [];
                  const badges = b.badges ?? [];
                  return (
                    <div
                      key={b.id}
                      className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-main-400 hover:shadow-sm"
                    >
                      <div className="relative aspect-square overflow-hidden bg-gray-50">
                        {b.featured_image ? (
                          <MediaImage
                            src={b.featured_image}
                            alt={b.name}
                            fill
                            sizes="200px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <Boxes className="h-8 w-8" />
                          </div>
                        )}
                        <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {badges.map((badge) => (
                              <span
                                key={badge.id}
                                className="rounded-full px-2 py-0.5 text-[10px] font-medium text-white shadow-sm"
                                style={{
                                  backgroundColor: badge.color || "#0f172a",
                                }}
                              >
                                {badge.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        {b.bundle_type_label && (
                          <Badge
                            tone="blue"
                            className="absolute bottom-2 right-2"
                          >
                            {b.bundle_type_label}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <div className="space-y-0.5">
                          <p
                            className="truncate text-sm font-semibold text-gray-900"
                            title={b.name}
                          >
                            {b.name}
                          </p>
                          {b.bundle_category?.name && (
                            <p className="truncate text-[11px] text-gray-500">
                              {b.bundle_category.name}
                            </p>
                          )}
                        </div>
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {tags.map((tag) => (
                              <span
                                key={tag.id}
                                className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600"
                              >
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="mt-auto space-y-2 border-t border-gray-100 pt-2">
                          {moq != null && (
                            <p className="text-[10px] text-gray-500">
                              حداقل سفارش: {moq} عدد
                            </p>
                          )}
                          <p className="truncate text-xs font-bold text-gray-900">
                            {price != null
                              ? `${formatPrice(Number(price))} ریال`
                              : "قیمت ثبت نشده"}
                          </p>
                          <Button
                            variant={
                              isSelected("bundle", b.id) ? "ghost" : "primary"
                            }
                            size="sm"
                            className="h-7 w-full text-[11px]"
                            onClick={() => setCheckBundleId(b.id)}
                            disabled={
                              isSelected("bundle", b.id) ||
                              checkBundleId === b.id
                            }
                          >
                            {isSelected("bundle", b.id)
                              ? "افزوده شد"
                              : checkBundleId === b.id
                                ? "در حال بررسی..."
                                : "افزودن"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* sady: سنتینل لود تدریجی با اسکرول */}
            <div ref={loadMoreRef} className="flex justify-center py-4">
              {activeQuery.isFetchingNextPage ? (
                <Loader2 className="h-5 w-5 animate-spin text-main-500" />
              ) : activeQuery.hasNextPage ? (
                <span className="text-[11px] text-gray-400">
                  برای نمایش بیشتر اسکرول کنید
                </span>
              ) : null}
            </div>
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
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
