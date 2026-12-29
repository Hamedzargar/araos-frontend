"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { cn, formatPrice, onlyDigits } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { useInquiryMutations } from "../hooks/use-inquiries";
import { pricingSchema, PricingFormValues } from "../schemas/pricing.schema";
import { InquirySupplier, SavePricingPayload } from "../types";
import { SupplierStatusBadge } from "./supplier-status-badge";

function getErrorMessage(error: unknown) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "خطایی رخ داد. دوباره تلاش کنید."
  );
}

interface PricingCardProps {
  inquirySupplier: InquirySupplier;
  /** Read-only unit of measure taken from the product identity card. */
  productUom?: { id: number; name: string; symbol?: string } | null;
  /** Read-only lock (e.g. inquiry already in review/approved). */
  disabled?: boolean;
}

/**
 * Expandable supplier pricing card (قیمت‌گذاری کالا). Collapsed header shows
 * the saved offer summary; expanded body holds the امکان تامین form with the
 * lead-time repeater, Price TTL and assigned-admin notes.
 */
export interface PricingCardHandle {
  /** Saves the card only when it has unsaved changes; resolves the outcome. */
  saveIfDirty: () => Promise<{ ok: boolean; saved: boolean }>;
}

export const PricingCard = forwardRef<PricingCardHandle, PricingCardProps>(
  function PricingCard({ inquirySupplier, productUom, disabled = false }, ref) {
  const { savePricing } = useInquiryMutations();
  const [expanded, setExpanded] = useState(false);
  const pricing = inquirySupplier.pricing;

  const form = useForm<PricingFormValues>({
    resolver: zodResolver(pricingSchema),
    defaultValues: {
      can_supply: pricing?.can_supply === false ? "no" : "yes",
      offered_price: pricing?.offered_price != null ? String(pricing.offered_price) : "",
      lead_time_ranges: (pricing?.lead_time_ranges ?? []).map((r) => ({
        max_quantity: String(r.max_quantity),
        normal_days: String(r.normal_days),
        vip_days: String(r.vip_days),
      })),
      price_ttl: pricing?.price_ttl ?? "",
      notes: pricing?.notes ?? "",
      not_suppliable_reason: pricing?.not_suppliable_reason ?? "",
    },
  });

  const { control, setValue, watch, getValues, trigger, reset, formState, handleSubmit } = form;

  // Baseline of the last persisted values. RHF's `isDirty` is a render snapshot
  // and stays stale for `setValue`-driven (unregistered) fields, so we compare
  // against the live form values instead.
  const savedValuesRef = useRef<PricingFormValues | null>(null);
  if (savedValuesRef.current === null) {
    savedValuesRef.current = form.getValues();
  }
  const ranges = useFieldArray<PricingFormValues, "lead_time_ranges", "key">({
    control,
    name: "lead_time_ranges",
  });
  const canSupply = watch("can_supply") === "yes";
  const leadTimeError = formState.errors.lead_time_ranges;
  const leadTimeErrorMessage = leadTimeError?.message ?? leadTimeError?.root?.message;

  const buildPayload = (values: PricingFormValues): SavePricingPayload => ({
    can_supply: values.can_supply === "yes",
    offered_price: values.can_supply === "yes" ? Number(values.offered_price) : null,
    unit_of_measure_id: productUom?.id ?? null,
    lead_time_ranges:
      values.can_supply === "yes"
        ? values.lead_time_ranges.map((r) => ({
            max_quantity: Number(r.max_quantity),
            normal_days: Number(r.normal_days),
            vip_days: Number(r.vip_days),
          }))
        : [],
    price_ttl: values.can_supply === "yes" ? (values.price_ttl?.trim() || null) : null,
    notes: values.notes?.trim() || null,
    not_suppliable_reason:
      values.can_supply === "no"
        ? (values.not_suppliable_reason?.trim() || null)
        : null,
  });

  const save = async (values: PricingFormValues) => {
    await savePricing.mutateAsync({
      inquiryId: inquirySupplier.inquiry_id,
      supplierId: inquirySupplier.supplier_id,
      payload: buildPayload(values),
    });
    // Re-baseline so only changes made after this save count as unsaved.
    reset(values);
    savedValuesRef.current = values;
  };

  const handleSave = handleSubmit(async (values) => {
    try {
      await save(values);
      toast.success("پاسخ تامین‌کننده ذخیره شد");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  });

  useImperativeHandle(ref, () => ({
    saveIfDirty: async () => {
      const current = getValues();
      if (JSON.stringify(current) === JSON.stringify(savedValuesRef.current)) {
        return { ok: true, saved: false };
      }
      const valid = await trigger();
      if (!valid) {
        setExpanded(true);
        return { ok: false, saved: false };
      }
      try {
        await save(current);
        return { ok: true, saved: true };
      } catch (e) {
        toast.error(getErrorMessage(e));
        return { ok: false, saved: false };
      }
    },
  }));

  const supplier = inquirySupplier.supplier;
  const assignedAdminName = inquirySupplier.assigned_admin?.full_name ?? "—";
  const rating =
    inquirySupplier.rating != null ? `امتیاز: ${inquirySupplier.rating}` : null;
  const offeredPrice =
    pricing?.offered_price != null
      ? `${formatPrice(pricing.offered_price)} ریال`
      : "—";
  const priceTtl = pricing?.price_ttl ?? "—";
  const leadTimeRanges = pricing?.lead_time_ranges ?? [];
  const approved =
    inquirySupplier.status === "approved" ||
    inquirySupplier.is_primary === true;
  // sady: تگ تایید فقط بعد از ثبت قیمت نمایش داده می‌شود
  const hasRecordedPrice =
    pricing?.offered_price != null &&
    String(pricing.offered_price).trim() !== "";
  const showApprovalBadge = approved || hasRecordedPrice;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-3 px-4 py-3.5 transition-colors",
          expanded && "bg-blue-100"
        )}
      >
        <div className="flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-gray-900">
              {supplier?.name ?? `تامین‌کننده #${inquirySupplier.supplier_id}`}
            </p>
            <SupplierStatusBadge supplier={inquirySupplier} />
          </div>
          <p className="text-xs text-gray-500">کارشناس تامین: {assignedAdminName}</p>
        </div>

        {rating && <span className="text-xs text-gray-600">{rating}</span>}

        <div className="flex items-center gap-3">
          {showApprovalBadge && (
            <Badge tone={approved ? "green" : "red"}>
              {approved ? "تایید شده" : "تایید نشده"}
            </Badge>
          )}
          <span className="text-xs text-gray-700">قیمت ادعایی: {offeredPrice}</span>
          <span className="text-xs text-gray-500">
            اعتبار قیمت (Price TTL): {priceTtl}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-gray-400 transition-transform",
              expanded && "rotate-180"
            )}
          />
        </div>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-gray-100 px-4 py-4">
          {leadTimeRanges.length > 0 && (
            <div className="flex flex-col items-end gap-2">
              <p className="text-xs font-semibold text-gray-700">زمان آماده‌سازی</p>
              <div className="grid grid-cols-2 gap-2">
                {leadTimeRanges.map((r, i) => (
                  <div
                    key={r.id ?? i}
                    className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700"
                  >
                    تا {r.max_quantity}: زمان عادی: {r.normal_days} روز
                    <span className="mx-1">|</span>
                    زمان VIP: {r.vip_days} روز
                  </div>
                ))}
              </div>
            </div>
          )}

          <fieldset disabled={disabled} className="space-y-4">
            <div className="flex flex-col items-start gap-1 mb-8">
              <p className="text-xs text-gray-600 mb-3">آیا کالا قابل تامین است؟</p>
              <div className="flex justify-end gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                  <input
                    type="radio"
                    checked={canSupply}
                    onChange={() => setValue("can_supply", "yes", { shouldDirty: true })}
                    className="h-4 w-4 border-gray-300 text-main-600 focus:ring-main-500"
                  />
                  بله
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                  <input
                    type="radio"
                    checked={!canSupply}
                    onChange={() => setValue("can_supply", "no", { shouldDirty: true })}
                    className="h-4 w-4 border-gray-300 text-main-600 focus:ring-main-500"
                  />
                  خیر
                </label>
              </div>
            </div>

            {canSupply ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <FormField
                    className="w-full"
                    label="قیمت خرید ادعایی"
                    error={formState.errors.offered_price?.message}
                  >
                    <PriceInput
                      placeholder="مثال: ۳,۰۰۰,۰۰۰ ریال"
                      value={watch("offered_price")}
                      onValueChange={(value) =>
                        setValue("offered_price", value, { shouldDirty: true })
                      }
                    />
                  </FormField>
                  <FormField
                    className="w-full"
                    label="واحد سنجش"
                    hint={
                      <span className="text-[10px] text-gray-400">
                        از شناسنامه کالا
                      </span>
                    }
                  >
                    <Input
                      readOnly
                      dir="rtl"
                      value={productUom?.name ?? "—"}
                      className="bg-gray-100 text-gray-500"
                    />
                  </FormField>
                </div>

                <div className="rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between px-4 py-3">
                    <p className="text-xs font-semibold text-gray-700">
                      زمان آماده‌سازی (Lead time) براساس بازه
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        ranges.append({ max_quantity: "", normal_days: "", vip_days: "" })
                      }
                    >
                      <Plus className="h-4 w-4" />
                      افزودن بازه
                    </Button>
                  </div>
                  {leadTimeErrorMessage && (
                    <p className="px-4 pt-3 text-xs text-red-500">
                      {leadTimeErrorMessage}
                    </p>
                  )}
                  <div className="space-y-3 px-4 py-3">
                    {ranges.fields.map((field, index) => (
                      <div
                        key={field.key}
                        className="flex items-end justify-between gap-3 bg-gray-100 px-3 py-3 rounded-lg"
                      >
                        <FormField
                          className="w-full"
                          label="حداکثر تعداد"
                          error={
                            formState.errors.lead_time_ranges?.[index]?.max_quantity
                              ?.message
                          }
                        >
                          {/* sady: فقط عدد + پشتیبانی ارقام فارسی/عربی */}
                          <Input
                            dir="ltr"
                            inputMode="numeric"
                            placeholder="۱۰۰"
                            value={watch(`lead_time_ranges.${index}.max_quantity`)}
                            onChange={(e) =>
                              setValue(
                                `lead_time_ranges.${index}.max_quantity`,
                                onlyDigits(e.target.value),
                                { shouldDirty: true }
                              )
                            }
                          />
                        </FormField>
                        <FormField
                          className="w-full"
                          label="زمان عادی"
                          error={
                            formState.errors.lead_time_ranges?.[index]?.normal_days
                              ?.message
                          }
                        >
                          <Input
                            dir="ltr"
                            inputMode="numeric"
                            placeholder="۳ روز"
                            value={watch(`lead_time_ranges.${index}.normal_days`)}
                            onChange={(e) =>
                              setValue(
                                `lead_time_ranges.${index}.normal_days`,
                                onlyDigits(e.target.value),
                                { shouldDirty: true }
                              )
                            }
                          />
                        </FormField>
                        <FormField
                          className="w-full"
                          label="زمان VIP"
                          error={
                            formState.errors.lead_time_ranges?.[index]?.vip_days
                              ?.message
                          }
                        >
                          <Input
                            dir="ltr"
                            inputMode="numeric"
                            placeholder="۲ روز"
                            value={watch(`lead_time_ranges.${index}.vip_days`)}
                            onChange={(e) =>
                              setValue(
                                `lead_time_ranges.${index}.vip_days`,
                                onlyDigits(e.target.value),
                                { shouldDirty: true }
                              )
                            }
                          />
                        </FormField>
                        <button
                          type="button"
                          onClick={() => ranges.remove(index)}
                          className="text-red-400 hover:text-red-600 px-3 py-3 border border-gray-300 rounded-md cursor-pointer"
                          aria-label="حذف بازه"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {ranges.fields.length === 0 && (
                      <p className="text-xs text-gray-400">
                        هنوز بازه‌ای اضافه نشده است.
                      </p>
                    )}
                  </div>
                </div>

                <FormField
                  className="w-full"
                  label="مدت اعتبار قیمت (Price TTL)"
                  error={formState.errors.price_ttl?.message}
                >
                  <DateField
                    placeholder="انتخاب تاریخ..."
                    value={watch("price_ttl")}
                    onChange={(value) =>
                      setValue("price_ttl", value, { shouldDirty: true })
                    }
                  />
                </FormField>

                <FormField label="توضیحات کارشناس تأمین">
                  <Textarea
                    rows={3}
                    placeholder="توضیحات تکمیلی کارشناس تامین"
                    value={watch("notes")}
                    onChange={(e) =>
                      setValue("notes", e.target.value, { shouldDirty: true })
                    }
                  />
                </FormField>
              </>
            ) : (
              <FormField
                label="دلیل قابل تامین نبودن کالا را ثبت کنید."
                error={formState.errors.not_suppliable_reason?.message}
              >
                <Textarea
                  rows={3}
                  placeholder="توضیحات..."
                  value={watch("not_suppliable_reason")}
                  onChange={(e) =>
                    setValue("not_suppliable_reason", e.target.value, {
                      shouldDirty: true,
                    })
                  }
                />
              </FormField>
            )}

            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                onClick={handleSave}
                disabled={disabled || savePricing.isPending}
              >
                {savePricing.isPending ? "در حال ذخیره..." : "ذخیره پاسخ تامین‌کننده"}
              </Button>
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
  }
);