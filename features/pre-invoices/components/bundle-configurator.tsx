"use client";

// features/pre-invoices/components/bundle-configurator.tsx
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Info,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Select } from "@/components/ui/select";
import { YesNoChoice } from "@/components/ui/yes-no";
import { useBundle } from "@/features/bundles/hooks/use-bundles";
import type { BomItem } from "@/features/bundles/types/bundle.types";
import {
  canManageShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCartPreview } from "../hooks/use-pre-invoices";
import { isPreviewBlocked, previewBlockMessages } from "../lib/preview";
import type { ItemSelections, PreviewItemInput } from "../types";

interface ChangeableNodes {
  alternatives: BomItem[];
  custom: BomItem[];
}

function collectChangeableNodes(
  nodes: BomItem[],
  acc: ChangeableNodes
): ChangeableNodes {
  for (const node of nodes) {
    if (node.change_type === "alternative") acc.alternatives.push(node);
    else if (node.change_type === "custom_design") acc.custom.push(node);
    if (node.children?.length) collectChangeableNodes(node.children, acc);
  }
  return acc;
}

function toNumber(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function productName(node: BomItem) {
  return node.product?.name ?? `کالا #${node.product_id}`;
}

/** Configure page — choose options, see live price/MOQ, then add the line to the cart. */
export function BundleConfigurator({ bundleId }: { bundleId: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: permissions } = usePermissions();
  const canManage = canManageShop(permissions);
  const { addItem } = useCart();
  const { data: bundle, isLoading } = useBundle(bundleId);

  const [hydrated, setHydrated] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [alternativeChoices, setAlternativeChoices] = useState<
    Record<number, number>
  >({});
  const [customDesignNeeded, setCustomDesignNeeded] = useState<
    Record<number, boolean>
  >({});
  const [brandingNeeded, setBrandingNeeded] = useState<Record<number, boolean>>(
    {}
  );

  const changeable = useMemo(
    () =>
      collectChangeableNodes(bundle?.bom ?? [], {
        alternatives: [],
        custom: [],
      }),
    [bundle]
  );

  const brandings = useMemo(() => bundle?.brandings ?? [], [bundle]);
  const hasCustomization = changeable.custom.length > 0 || brandings.length > 0;

  // Derived: true when any custom_design/branding row is marked needed.
  const personalization = useMemo(
    () =>
      changeable.custom.some(
        (node) => node.id != null && customDesignNeeded[node.id]
      ) ||
      brandings.some(
        (branding) => branding.id != null && brandingNeeded[branding.id]
      ),
    [changeable, customDesignNeeded, brandings, brandingNeeded]
  );

  if (bundle && !hydrated) {
    setHydrated(true);
    const requested = Number(searchParams.get("quantity"));
    setQuantity(
      requested > 0
        ? requested
        : bundle.moq?.level_one ?? bundle.minimum_order_quantity ?? 1
    );
    const defaults: Record<number, number> = {};
    changeable.alternatives.forEach((node) => {
      if (node.id != null) defaults[node.id] = node.product_id;
    });
    setAlternativeChoices(defaults);
  }

  const selections = useMemo<ItemSelections>(
    () => ({
      alternatives: changeable.alternatives
        .filter(
          (node) =>
            node.id != null &&
            alternativeChoices[node.id] != null &&
            alternativeChoices[node.id] !== node.product_id
        )
        .map((node) => ({
          bundle_bom_item_id: node.id as number,
          product_id: alternativeChoices[node.id as number],
        })),
      custom_design: changeable.custom
        .filter((node) => node.id != null)
        .map((node) => ({
          bundle_bom_item_id: node.id as number,
          needed: customDesignNeeded[node.id as number] ?? false,
        })),
      branding: brandings
        .filter((branding) => branding.id != null)
        .map((branding) => ({
          bundle_branding_id: branding.id as number,
          needed: brandingNeeded[branding.id as number] ?? false,
        })),
    }),
    [
      changeable,
      alternativeChoices,
      customDesignNeeded,
      brandingNeeded,
      brandings,
    ]
  );

  const previewItems = useMemo<PreviewItemInput[]>(
    () =>
      bundle
        ? [
            {
              bundle_id: bundle.id,
              quantity,
              delivery_timing: "normal",
              selections,
            },
          ]
        : [],
    [bundle, quantity, selections]
  );

  const preview = useCartPreview(previewItems);
  const result = preview.data?.items?.[0];

  const selectionSummary = useMemo(() => {
    const labels: string[] = [];
    changeable.alternatives.forEach((node) => {
      if (node.id == null) return;
      const chosen = alternativeChoices[node.id];
      if (chosen != null && chosen !== node.product_id) {
        const chosenName =
          (node.alternatives ?? []).find((alt) => alt.product_id === chosen)
            ?.product?.name ?? `#${chosen}`;
        labels.push(`جایگزین: ${chosenName}`);
      }
    });
    if (personalization) {
      changeable.custom.forEach((node) => {
        if (node.id != null && customDesignNeeded[node.id]) {
          labels.push(`اختصاصی‌سازی: ${productName(node)}`);
        }
      });
      brandings.forEach((branding) => {
        if (branding.id != null && brandingNeeded[branding.id]) {
          labels.push(
            `برندینگ: ${branding.product?.name ?? `#${branding.product_id}`}`
          );
        }
      });
    }
    return labels;
  }, [
    changeable,
    alternativeChoices,
    customDesignNeeded,
    brandingNeeded,
    brandings,
    personalization,
  ]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!bundle) return null;

  const isSellable = bundle.is_sellable === true;
  const basePrice = toNumber(bundle.bundle_price);
  const minPrice =
    basePrice != null
      ? basePrice * (bundle.moq?.level_one ?? bundle.minimum_order_quantity ?? 0)
      : null;
  const total = result ? result.unit_price * quantity : null;
  const requiredMoq =
    result?.required_moq ?? bundle.moq?.level_one ?? bundle.minimum_order_quantity ?? null;
  const blocked = !isSellable || isPreviewBlocked(result);
  const blockMessages = previewBlockMessages(result);

  const levelLabel = personalization
    ? "اختصاصی‌سازی و چاپ"
    : selections.alternatives.length > 0
      ? "جایگزینی اجزا"
      : "بدون شخصی‌سازی";

  const handleAdd = () => {
    if (!canManage) {
      toast.error("شما دسترسی افزودن به سبد خرید را ندارید.");
      return;
    }
    addItem({
      bundleId: bundle.id,
      bundleName: bundle.name,
      bundleType: bundle.bundle_type,
      bundleDescription: bundle.short_description ?? bundle.sale_description,
      bundleImage: bundle.featured_image,
      quantity,
      deliveryTiming: "normal",
      selections,
      selectionSummary,
    });
    toast.success("به سبد خرید اضافه شد");
    router.push("/shop/cart");
  };

  return (
    <div className="space-y-5 pb-4">
      <Link
        href={`/shop/${bundleId}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowRight className="h-4 w-4" />
        بازگشت به محصول
      </Link>

      {!isSellable && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
          این محصول در حال حاضر قابل فروش نیست و امکان افزودن آن وجود ندارد.
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_400px]">
        {/* Summary & purchase (left) */}
        <div className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 lg:order-2 lg:sticky lg:top-5">
          <div className="text-center">
            <h1 className="mb-2 text-xl font-bold text-gray-900">
              {bundle.name}
            </h1>
            {bundle.short_description && (
              <p className="text-xs leading-relaxed text-gray-500">
                {bundle.short_description}
              </p>
            )}
          </div>

          <div className="text-center">
            <span className="ml-1 text-sm text-gray-600">
              قیمت پایه هر عدد:
            </span>
            <strong className="text-base font-bold text-gray-900">
              {basePrice != null ? `${formatPrice(basePrice)} ریال` : "—"}
            </strong>
          </div>

          <div className="flex flex-col items-center gap-2 text-sm text-gray-700">
            {/* <div className="flex gap-1.5">
              <span className="text-gray-500">زمان آماده‌سازی:</span>
              <span className="font-medium">
                {bundle.unit_packing_time_min != null
                  ? `${bundle.unit_packing_time_min} دقیقه`
                  : "—"}
              </span>
            </div> */}
            <div className="flex gap-1.5">
              <span className="text-gray-500">موجود در انبار:</span>
              <span className="font-medium">—</span>
            </div>
            {hasCustomization && (
              <div className="flex gap-1.5">
                <span className="text-gray-500">سطح شخصی‌سازی:</span>
                <span className="font-medium">{levelLabel}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center justify-center rounded-lg border border-gray-100 bg-gray-50 p-3 text-xs">
              <span className="mb-1 text-gray-500">حداقل سفارش (MOQ):</span>
              <span className="text-sm font-bold text-gray-900">
                {requiredMoq != null ? `${requiredMoq} عدد` : "—"}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-lg border border-gray-100 bg-gray-50 p-3 text-xs">
              <span className="mb-1 text-gray-500">حداقل قیمت:</span>
              <span className="text-sm font-bold text-gray-900">
                {minPrice != null ? `${formatPrice(minPrice)} ریال` : "—"}
              </span>
            </div>
          </div>

          <div className="my-1 h-px w-full bg-gray-100" />

          <div className="flex flex-col gap-2">
            <label
              htmlFor="configure-quantity"
              className="text-sm font-medium text-gray-900"
            >
              تعداد سفارش
            </label>
            <Input
              id="configure-quantity"
              type="number"
              dir="ltr"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="text-center"
            />
          </div>

          {changeable.alternatives.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-gray-200 text-sm">
              <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50 font-medium">
                <div className="border-l border-gray-200 p-2.5 text-center text-gray-600">
                  کالاهای اصلی محصول
                </div>
                <div className="p-2.5 text-center text-gray-600">
                  کالاهای جایگزین
                </div>
              </div>
              {changeable.alternatives
                .filter((node) => node.id != null)
                .map((node) => {
                  const chosen =
                    alternativeChoices[node.id as number] ?? node.product_id;
                  const chosenName =
                    chosen === node.product_id
                      ? productName(node)
                      : (node.alternatives ?? []).find(
                          (alt) => alt.product_id === chosen
                        )?.product?.name ?? `#${chosen}`;
                  return (
                    <div
                      key={node.id}
                      className="grid grid-cols-2 border-b border-gray-100 last:border-0"
                    >
                      <div className="border-l border-gray-100 p-2.5 text-center text-gray-900">
                        {productName(node)}
                      </div>
                      <div className="p-2.5 text-center text-gray-500">
                        {chosenName}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <span className="text-sm text-gray-600">مجموع قیمت:</span>
            <span className="text-base font-bold text-gray-900">
              {total != null ? `${formatPrice(total)} ریال` : "—"}
            </span>
          </div>

          {blockMessages.map((message, i) => (
            <div
              key={i}
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <p className="flex-1 text-right text-sm text-gray-600">
                {message}
              </p>
            </div>
          ))}

          <Button
            variant="default"
            onClick={handleAdd}
            disabled={blocked || !canManage}
            className="w-full py-3.5"
          >
            افزودن به سبد خرید
          </Button>
        </div>

        {/* Customization panel (right) */}
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white lg:order-1">
          <div className="border-b border-gray-200 p-5 text-right">
            <h2 className="text-lg font-bold text-gray-900">سطح شخصی‌سازی</h2>
          </div>

          <div className="flex flex-col gap-8 p-6">
            {/* Section 1 — internal components (alternatives) */}
            {changeable.alternatives.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="text-right">
                  <h3 className="mb-1 text-sm font-bold text-gray-900">
                    اجزای داخلی محصول
                  </h3>
                  <p className="text-xs text-gray-500">
                    فقط جایگزینی با گزینه‌های هم‌رده فعال است.
                  </p>
                </div>

                {changeable.alternatives
                  .filter((node) => node.id != null)
                  .map((node) => {
                    const options = [
                      { value: node.product_id, label: productName(node) },
                      ...(node.alternatives ?? []).map((alt) => ({
                        value: alt.product_id,
                        label: alt.product?.name ?? `#${alt.product_id}`,
                      })),
                    ];
                    const selected =
                      alternativeChoices[node.id as number] ?? node.product_id;
                    return (
                      <div
                        key={node.id}
                        className="flex flex-col items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <NodeThumb image={node.product?.featured_image} />
                          <div className="text-right">
                            <div className="mb-0.5 text-xs text-gray-500">
                              کالای اصلی
                            </div>
                            <div className="text-sm font-bold text-gray-900">
                              {productName(node)}
                            </div>
                            <div className="text-xs text-gray-600">
                              تعداد: {node.quantity} عدد
                            </div>
                          </div>
                        </div>
                        <div className="flex w-full items-center gap-3 sm:w-auto">
                          <div className="hidden text-right text-xs text-gray-500 sm:block">
                            کالای جایگزین
                          </div>
                          <div className="flex-1 sm:w-48">
                            <Select
                              instanceId={`alt-${node.id}`}
                              options={options}
                              value={
                                options.find((o) => o.value === selected) ??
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
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {changeable.alternatives.length > 0 && hasCustomization && (
              <div className="w-full border-t border-dashed border-gray-200" />
            )}

            {/* Section 2 — customization (custom_design) */}
            {changeable.custom.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="text-right">
                  <h3 className="mb-1 text-sm font-bold text-gray-900">
                    اختصاصی‌سازی اجزای محصول
                  </h3>
                  <p className="text-xs text-gray-500">
                    اجزای موردنظر برای چاپ یا شخصی‌سازی را انتخاب کنید.
                  </p>
                </div>

                {changeable.custom
                  .filter((node) => node.id != null)
                  .map((node) => (
                    <div
                      key={node.id}
                      className="flex flex-col items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <NodeThumb image={node.product?.featured_image} />
                        <div className="text-right">
                          <div className="mb-0.5 text-xs text-gray-500">
                            کالای اصلی
                          </div>
                          <div className="text-sm font-bold text-gray-900">
                            {productName(node)}
                          </div>
                          <div className="text-xs text-gray-600">
                            تعداد: {node.quantity} عدد
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
                        <span className="text-sm text-gray-900">
                          این جزء اختصاصی‌سازی شود؟
                        </span>
                        <YesNoChoice
                          value={customDesignNeeded[node.id as number] ?? false}
                          onChange={(value) =>
                            setCustomDesignNeeded((prev) => ({
                              ...prev,
                              [node.id as number]: value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Section 3 — branding */}
            {brandings.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="text-right">
                  <h3 className="mb-1 text-sm font-bold text-gray-900">
                    برندینگ
                  </h3>
                  <p className="text-xs text-gray-500">
                    اجزای موردنظر برای چاپ یا شخصی‌سازی را انتخاب کنید.
                  </p>
                </div>

                {brandings.map((branding) => (
                  <div
                    key={branding.id ?? branding.product_id}
                    className="flex flex-col items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      {/* sady: تصویر محصول (نه موکاپ) در بخش برندینگ */}
                      <NodeThumb image={branding.product?.featured_image} />
                      <div className="text-right">
                        <div className="mb-0.5 text-xs text-gray-500">
                          کالای اصلی
                        </div>
                        <div className="text-sm font-bold text-gray-900">
                          {branding.product?.name ?? `#${branding.product_id}`}
                        </div>
                        <div className="text-xs text-gray-600">تعداد: ۱ عدد</div>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
                      <span className="text-sm text-gray-900">
                        این جزء برندینگ شود؟
                      </span>
                      <YesNoChoice
                        value={
                          branding.id != null
                            ? brandingNeeded[branding.id] ?? false
                            : false
                        }
                        disabled={branding.id == null}
                        onChange={(value) =>
                          branding.id != null &&
                          setBrandingNeeded((prev) => ({
                            ...prev,
                            [branding.id as number]: value,
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!hasCustomization && changeable.alternatives.length === 0 && (
              <p className="text-sm text-gray-500">
                گزینه‌ای برای پیکربندی این محصول وجود ندارد.
              </p>
            )}

            <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
              <p className="font-bold">
                «پس از تأیید پیش‌فاکتور، تنظیمات انتخاب‌شده برای اجرا به واحدهای
                مربوطه ارسال و فرآیند آماده‌سازی سفارش آغاز می‌شود.»
              </p>
            </div>
          </div>
        </div>
      </div>

      {preview.isPending && (
        <p className="flex items-center gap-2 text-xs text-gray-400">
          <Loader2 className="h-3 w-3 animate-spin" />
          در حال به‌روزرسانی قیمت‌ها...
        </p>
      )}
    </div>
  );
}

function NodeThumb({ image }: { image?: string | null }) {
  // sady: اگر عکسی وجود ندارد یا بارگذاری آن خطا داد، هیچ کادری نمایش داده نشود
  const [failed, setFailed] = useState(false);
  if (!image || failed) return null;
  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-gray-100">
      <MediaImage
        src={image}
        alt=""
        fill
        sizes="56px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
