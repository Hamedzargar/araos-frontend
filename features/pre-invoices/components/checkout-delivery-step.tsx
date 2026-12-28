"use client";

// features/pre-invoices/components/checkout-delivery-step.tsx
import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Factory,
  Image as ImageIcon,
  Loader2,
  MapPin,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { MediaImage } from "@/components/ui/media-image";
import { Select } from "@/components/ui/select";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import {
  canManageShop,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  enumLabel,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
} from "@/lib/enums";
import { cn, FIELD_LIMITS, onlyDigits } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";
import { useCheckout } from "../hooks/use-checkout";
import {
  useCartPreview,
  useResolveLead,
  useSaleMethods,
} from "../hooks/use-pre-invoices";
import { isPreviewBlocked, previewBlockMessages, deliveryDateError, usableEarliestDate } from "../lib/preview";
import { resolveSaleMethod } from "../lib/sale-methods";
import type { DeliveryMethod, PreviewItemInput } from "../types";
import { DELIVERY_MODES, DELIVERY_TIMINGS } from "../types";
import { CheckoutSummary } from "./checkout-summary";

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  return fallback;
}

/** Read-only display for customer fields that already have a value. */
function ReadOnlyValue({ value }: { value: string }) {
  return (
    <div className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 px-3 text-sm text-zinc-700">
      {value}
    </div>
  );
}

const DELIVERY_METHOD_CARDS: Array<{
  value: DeliveryMethod;
  title: string;
  description: string;
  icon: typeof Factory;
}> = [
  {
    value: "customer_pickup",
    title: "تحویل درب کارگاه آراهنر",
    description: "محصولات در تاریخ منتخب یکجا تحویل می‌شوند.",
    icon: Factory,
  },
  {
    value: "ship_to_address",
    title: "ارسال به آدرس مشتری",
    description: "ارسال به آدرس ثبت‌شده مشتری.",
    icon: Truck,
  },
];

export function CheckoutDeliveryStep() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canManage = canManageShop(permissions);
  const { items, updateItem } = useCart();
  const { draft, updateDraft, resolved, setResolved } = useCheckout();
  const resolve = useResolveLead();
  const { data: saleMethods = [] } = useSaleMethods();
  const effectiveSaleMethod = resolveSaleMethod(saleMethods, draft.saleMethod);

  const customerId = resolved?.customer?.id ?? 0;
  const { data: customer } = useCustomer(customerId);
  const addresses = customer?.addresses ?? [];
  const defaultAddress =
    addresses.find((address) => address.is_default) ?? addresses[0];

  // Prefer the resolve-lead snapshot, then the full customer detail (the lead
  // summary may omit some fields). A value that exists is shown read-only.
  const legalName = resolved?.customer?.legal_name ?? customer?.legal_name ?? "";
  const nationalId = resolved?.customer?.national_id ?? customer?.national_id ?? "";
  const economicCode =
    resolved?.customer?.economic_code ?? customer?.economic_code ?? "";
  const postalCode = defaultAddress?.postal_code ?? "";

  const shopDataComplete =
    Boolean(legalName || draft.legalName) &&
    Boolean(nationalId || draft.nationalId) &&
    Boolean(economicCode || draft.economicCode) &&
    Boolean(postalCode || draft.postalCode);

  const previewItems = useMemo<PreviewItemInput[]>(
    () =>
      items.map((item) => ({
        bundle_id: item.bundleId,
        quantity: item.quantity,
        delivery_timing: item.deliveryTiming,
        selections: item.selections,
      })),
    [items]
  );
  const preview = useCartPreview(previewItems, {
    sale_method: effectiveSaleMethod || undefined,
  });
  const results = preview.data?.items ?? [];
  const totals = preview.data?.totals;

  const handleResolve = () => {
    if (!canManage) {
      toast.error("شما دسترسی ثبت سفارش را ندارید.");
      return;
    }
    const trimmed = draft.code.trim();
    if (!trimmed) {
      toast.error("کد پیش‌فاکتور الزامی است");
      return;
    }
    resolve.mutate(trimmed, {
      onSuccess: (data) => {
        setResolved(data);
        updateDraft({
          deliveryAddressId: null,
          legalName: "",
          nationalId: "",
          economicCode: "",
          postalCode: "",
        });
        if (data.already_invoiced) {
          toast.warning("این لید قبلاً فاکتور شده است");
        } else {
          toast.success("لید یافت شد");
        }
      },
      onError: (error) =>
        toast.error(apiErrorMessage(error, "کد پیش‌فاکتور یافت نشد")),
    });
  };

  const handleRemoveLead = () => {
    setResolved(null);
    updateDraft({
      code: "",
      deliveryAddressId: null,
      legalName: "",
      nationalId: "",
      economicCode: "",
      postalCode: "",
    });
    toast.info("لید از سبد خرید حذف شد.");
  };

  const hasBlockedLine = items.some((_, index) =>
    isPreviewBlocked(results[index])
  );

  const hasInvalidDeliveryDate = items.some((item, index) =>
    Boolean(deliveryDateError(results[index], draft.deliveryDates[item.lineId]))
  );

  const canProceed =
    canManage &&
    !!resolved &&
    !resolved.already_invoiced &&
    shopDataComplete &&
    items.length > 0 &&
    !hasBlockedLine &&
    !hasInvalidDeliveryDate &&
    items.every((item) => !!draft.deliveryDates[item.lineId]) &&
    (draft.deliveryMethod !== "ship_to_address" || !!draft.deliveryAddressId);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-white py-16 text-gray-400">
        <ShoppingCart className="h-10 w-10" />
        <p className="text-sm">سبد خرید خالی است.</p>
        <Link href="/shop">
          <Button variant="default" size="sm">
            بازگشت به فروشگاه
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px]">
      <CheckoutSummary
        items={items}
        results={results}
        totals={totals}
        onQuantityChange={(lineId, quantity) =>
          updateItem(lineId, { quantity })
        }
      />

      {/* Shipping details */}
      <div className="flex flex-col rounded-xl border border-gray-200 bg-white lg:order-1">
        <div className="border-b border-gray-200 p-5 text-right">
          <h2 className="mb-1 text-lg font-bold text-gray-900">
            تعیین زمان و نوع ارسال
          </h2>
          <p className="text-xs text-gray-500">
            در صورت نیاز برای هر محصول تاریخ و روش مستقل تعیین کنید.
          </p>
        </div>

        <div className="flex flex-col gap-6 p-6">
          {/* One-time code — sady: بعد از پیدا شدن لید مخفی می‌شود */}
          {!resolved && (
          <div className="flex flex-col gap-2">
            <label className="text-right text-sm font-medium text-gray-900">
              وارد کردن کد یک بار مصرف لید
            </label>
            <div className="flex gap-2">
              <Input
                dir="ltr"
                value={draft.code}
                onChange={(e) => updateDraft({ code: e.target.value })}
                className="flex-1"
              />
              <Button
                variant="default"
                onClick={handleResolve}
                disabled={resolve.isPending || !canManage}
              >
                {resolve.isPending ? "..." : "بررسی"}
              </Button>
            </div>
          </div>
          )}
          {resolved?.already_invoiced && (
            <p className="text-xs text-amber-700">
              برای این لید قبلاً پیش‌فاکتور/فاکتور ثبت شده است.
            </p>
          )}

          {/* Company info */}
          {resolved && (
            <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-100 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-300 text-white">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div className="grid flex-1 grid-cols-1 gap-x-8 gap-y-2 text-xs text-gray-600 sm:grid-cols-2">
                  <div className="mb-2 sm:col-span-2">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <div className="text-sm font-bold text-gray-900">
                        {resolved.customer?.legal_name}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={handleRemoveLead}
                      >
                        <Trash2 className="h-4 w-4" />
                        حذف لید
                      </Button>
                    </div>
                    <div>نام حقوقی شرکت: {resolved.customer?.legal_name}</div>
                    <div>
                      کد اقتصادی: {resolved.customer?.economic_code ?? "—"}
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {defaultAddress?.address_detail ?? "—"}
                      <MapPin className="h-3 w-3 text-gray-400" />
                    </div>
                  </div>
                  <div>شماره ملی: {resolved.customer?.national_id ?? "—"}</div>
                  <div>کد پستی: {defaultAddress?.postal_code ?? "—"}</div>
                  <div>تلفن: {defaultAddress?.phone_number ?? "—"}</div>
                  <div>رابط: {resolved.customer_user?.full_name ?? "—"}</div>
                  <div>
                    واحد سازمانی:{" "}
                    {enumLabel(
                      ORGANIZATIONAL_UNITS,
                      resolved.customer_user?.organizational_unit
                    )}
                  </div>
                  <div>
                    سمت:{" "}
                    {enumLabel(
                      SENIORITY_LEVELS,
                      resolved.customer_user?.organizational_position
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-gray-200 pt-4 sm:grid-cols-2">
                <FormField label="نام حقوقی سازمان *">
                  {legalName ? (
                    <ReadOnlyValue value={legalName} />
                  ) : (
                    <Input
                      value={draft.legalName}
                      onChange={(e) => updateDraft({ legalName: e.target.value })}
                    />
                  )}
                </FormField>
                <FormField label="شناسه ملی *">
                  {nationalId ? (
                    <ReadOnlyValue value={nationalId} />
                  ) : (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.nationalId}
                      value={draft.nationalId}
                      onChange={(e) =>
                        updateDraft({
                          nationalId: onlyDigits(
                            e.target.value,
                            FIELD_LIMITS.nationalId
                          ),
                        })
                      }
                    />
                  )}
                </FormField>
                <FormField label="کد اقتصادی *">
                  {economicCode ? (
                    <ReadOnlyValue value={economicCode} />
                  ) : (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.economicCode}
                      value={draft.economicCode}
                      onChange={(e) =>
                        updateDraft({
                          economicCode: onlyDigits(
                            e.target.value,
                            FIELD_LIMITS.economicCode
                          ),
                        })
                      }
                    />
                  )}
                </FormField>
                <FormField label="کد پستی *">
                  {postalCode ? (
                    <ReadOnlyValue value={postalCode} />
                  ) : (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.postalCode}
                      value={draft.postalCode}
                      onChange={(e) =>
                        updateDraft({
                          postalCode: onlyDigits(
                            e.target.value,
                            FIELD_LIMITS.postalCode
                          ),
                        })
                      }
                    />
                  )}
                </FormField>
              </div>
            </div>
          )}

          {/* Delivery type */}
          <div className="flex flex-col gap-3">
            <h3 className="mb-1 text-right text-sm font-bold text-gray-900">
              نوع تحویل
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {DELIVERY_METHOD_CARDS.map((card) => {
                const selected = draft.deliveryMethod === card.value;
                return (
                  <button
                    type="button"
                    key={card.value}
                    onClick={() => updateDraft({ deliveryMethod: card.value })}
                    className={cn(
                      "flex items-center gap-4 rounded-xl p-4 text-right transition-colors",
                      selected
                        ? "border-2 border-gray-800 bg-gray-50/30"
                        : "border border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                        selected
                          ? "bg-gray-800 text-white"
                          : "bg-gray-200 text-gray-600"
                      )}
                    >
                      <card.icon className="h-6 w-6" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-bold text-gray-900">
                        {card.title}
                      </span>
                      <span className="text-xs text-gray-500">
                        {card.value === "ship_to_address"
                          ? defaultAddress?.address_detail ?? card.description
                          : card.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Address */}
          {draft.deliveryMethod === "ship_to_address" && (
            <FormField label="آدرس تحویل *">
              <Select
                instanceId="checkout-delivery-address"
                placeholder={
                  resolved ? "انتخاب آدرس..." : "ابتدا کد را بررسی کنید"
                }
                isDisabled={!resolved}
                options={addresses.map((address) => ({
                  value: address.id as number,
                  label: address.address_name,
                }))}
                value={
                  addresses
                    .map((address) => ({
                      value: address.id as number,
                      label: address.address_name,
                    }))
                    .find((o) => o.value === draft.deliveryAddressId) ?? null
                }
                onChange={(opt) =>
                  updateDraft({
                    deliveryAddressId: opt ? Number(opt.value) : null,
                  })
                }
              />
            </FormField>
          )}

          {/* Per-product shipping time */}
          <div className="mt-2 flex flex-col gap-4">
            <h3 className="mb-1 text-right text-sm font-bold text-gray-900">
              زمان ارسال سفارش
            </h3>
            {items.map((item, index) => {
              const result = results[index];
              const blockMessages = previewBlockMessages(result);
              const earliest = usableEarliestDate(result);
              const dateError = deliveryDateError(
                result,
                draft.deliveryDates[item.lineId]
              );
              return (
                <div
                  key={item.lineId}
                  className="flex flex-col rounded-xl border border-gray-200"
                >
                  <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50/50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-200 text-gray-400">
                      {item.bundleImage ? (
                        <div className="relative h-full w-full">
                          <MediaImage
                            src={item.bundleImage}
                            alt={item.bundleName}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <ImageIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">
                        {item.bundleName}
                      </div>
                      {item.bundleDescription && (
                        <div className="text-xs text-gray-500">
                          {item.bundleDescription}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 p-2">
                    {DELIVERY_TIMINGS.map((timing) => {
                      const selected = item.deliveryTiming === timing.value;
                      return (
                        <label
                          key={timing.value}
                          className={cn(
                            "flex cursor-pointer items-start justify-between rounded-lg border p-3 transition-colors sm:items-center",
                            selected
                              ? "border-gray-200 bg-gray-50"
                              : "border-transparent hover:bg-gray-50"
                          )}
                        >
                          <div className="flex gap-3">
                            <input
                              type="radio"
                              name={`ship-${item.lineId}`}
                              checked={selected}
                              onChange={() =>
                                updateItem(item.lineId, {
                                  deliveryTiming: timing.value,
                                })
                              }
                              className="mt-1 h-4 w-4 accent-main-600 sm:mt-0"
                            />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {timing.value === "vip"
                                  ? "ارسال VIP"
                                  : "ارسال عادی"}
                              </div>
                              <div className="mt-0.5 text-xs text-gray-500">
                                {timing.value === "vip"
                                  ? "تحویل با اولویت بالاتر و در سریع‌ترین ظرفیت قابل ارائه"
                                  : "تحویل بر اساس ظرفیت عادی آماده‌سازی و ارسال"}
                              </div>
                            </div>
                          </div>
                        </label>
                      );
                    })}

                    <div className="p-2">
                      <FormField
                        label="تاریخ تحویل *"
                        error={dateError ?? undefined}
                        hint={
                          earliest ? `زودترین: ${earliest}` : undefined
                        }
                      >
                        <DateField
                          value={draft.deliveryDates[item.lineId] ?? ""}
                          minDate={earliest}
                          onChange={(value) => {
                            const nextError = deliveryDateError(result, value);
                            if (nextError) toast.error(nextError);
                            updateDraft({
                              deliveryDates: {
                                ...draft.deliveryDates,
                                [item.lineId]: value,
                              },
                            });
                          }}
                        />
                      </FormField>
                      {blockMessages.map((message, i) => (
                        <p key={i} className="mt-2 text-xs text-red-600">
                          {message}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Final delivery mode */}
          <div className="mt-2 flex flex-col gap-3 border-t border-dashed border-gray-200 pt-5">
            <h3 className="text-right text-sm font-bold text-gray-900">
              نوع تحویل را مشخص کنید:
            </h3>
            <div className="flex gap-6">
              {DELIVERY_MODES.map((mode) => (
                <label
                  key={mode.value}
                  className="flex cursor-pointer items-center gap-2 text-sm text-gray-900"
                >
                  <input
                    type="radio"
                    name="delivery-mode"
                    checked={draft.deliveryMode === mode.value}
                    onChange={() => updateDraft({ deliveryMode: mode.value })}
                    className="h-4 w-4 accent-main-600"
                  />
                  {mode.value === "consolidated"
                    ? "تحویل تجمیعی"
                    : "تحویل جداگانه هر محصول"}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 p-6">
          {!canProceed && (
            <p className="mb-2 text-xs text-gray-500">
              برای ادامه، کد یک بار مصرف را بررسی کنید، اطلاعات حقوقی/فروشگاهی
              را تکمیل کنید، تاریخ تحویل هر محصول را وارد کنید و در صورت ارسال
              به آدرس، آدرس را انتخاب کنید.
            </p>
          )}
          <Button
            variant="default"
            onClick={() => router.push("/shop/checkout/financial")}
            disabled={!canProceed}
            className="w-full py-3.5"
          >
            برو به اطلاعات مالی
          </Button>
        </div>
      </div>

      {preview.isPending && (
        <p className="col-span-full flex items-center gap-2 text-xs text-gray-400">
          <Loader2 className="h-3 w-3 animate-spin" />
          در حال به‌روزرسانی قیمت‌ها...
        </p>
      )}
    </div>
  );
}
