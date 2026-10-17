"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBundles } from "@/features/bundles/hooks/use-bundles";
import { useCustomer } from "@/features/customers/hooks/use-customers";
import { useShowroomAvailability } from "@/features/showroom-slots/hooks/use-showroom-slots";
import {
  INTERACTION_TYPES,
  ORDER_SIZES,
  PURCHASE_INTENTS,
} from "@/lib/enums";
import { useLead, useLeadMutations } from "../hooks/use-leads";
import { leadService, type LeadWizardPayload } from "../services/lead.service";
import { LeadInfoSection } from "./lead-info-section";

const STEPS = ["اطلاعات اولیه", "نوع تعامل", "زمان‌بندی"] as const;

function formatDayLabel(date: string) {
  const [year, month, day] = date.split("/").map(Number);
  const d = new DateObject({
    calendar: persian,
    locale: persian_fa,
    year,
    month,
    day,
  });
  return `${d.day} ${d.month.name}`;
}

interface RequestedProduct {
  bundle_id: number;
  quantity: number;
  bundle_needed_date: string;
}

export function LeadFunnelWizard({ leadId }: { leadId: number }) {
  const router = useRouter();
  const { data: lead, isLoading } = useLead(leadId);
  const { saveWizardLead, completeLead } = useLeadMutations();
  const { data: bundlesData } = useBundles({ per_page: 1000 });
  const { data: customer } = useCustomer(lead?.customer_id ?? 0);

  const [current, setCurrent] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  const [orderSize, setOrderSize] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState("");
  const [step1Note, setStep1Note] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [step2Note, setStep2Note] = useState("");
  const [showroomSlotId, setShowroomSlotId] = useState<number | null>(null);
  const [showroomDate, setShowroomDate] = useState("");
  const [suggestedDate, setSuggestedDate] = useState("");
  const [suggestedTime, setSuggestedTime] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [products, setProducts] = useState<RequestedProduct[]>([]);

  const { data: availability } = useShowroomAvailability();
  const days = availability ?? [];

  const selectedDay =
    days.find((day) => day.date === showroomDate) ??
    days.find((day) => day.slots.some((slot) => slot.id === showroomSlotId));
  const daySlots = selectedDay?.slots ?? [];

  if (lead && !hydrated) {
    setHydrated(true);
    setOrderSize(lead.order_size ?? "");
    setPurchaseIntent(lead.purchase_intent ?? "");
    setInteractionType(lead.preferred_interaction_type ?? "");
    setShowroomSlotId(lead.showroom_slot_id ?? null);
    setSuggestedDate(lead.customer_site_suggested_date ?? "");
    setSuggestedTime(lead.customer_site_suggested_time ?? "");
    setSiteAddress(lead.customer_site_address ?? "");
    setProducts(
      (lead.bundles ?? []).map((b) => ({
        bundle_id: b.bundle_id,
        quantity: b.quantity,
        bundle_needed_date: b.bundle_needed_date ?? "",
      }))
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  const step1Done = Boolean(lead.order_size && lead.purchase_intent);
  const step2Done = Boolean(lead.preferred_interaction_type);
  const step3Done =
    lead.preferred_interaction_type === "showroom"
      ? Boolean(lead.showroom_slot_id)
      : lead.preferred_interaction_type === "customer_site"
        ? Boolean(
            lead.customer_site_suggested_date &&
              lead.customer_site_suggested_time
          )
        : lead.preferred_interaction_type === "fast_track"
          ? Boolean(lead.bundles?.length)
          : false;

  const canEnter = (index: number) =>
    index === 0 || (index === 1 && step1Done) || (index === 2 && step2Done);

  const bundleOptions = (bundlesData?.data ?? []).map((b) => ({
    value: b.id,
    label: b.name,
  }));

  const save = (payload: LeadWizardPayload, note: string, title: string, next: number) => {
    saveWizardLead.mutate(
      { id: leadId, payload },
      {
        onSuccess: async () => {
          const body = note.trim();
          if (body) {
            await leadService
              .createNote(leadId, { title, body })
              .catch(() => undefined);
          }
          toast.success("ذخیره شد");
          setCurrent(next);
        },
        onError: () => toast.error("خطا در ذخیره"),
      }
    );
  };

  const saveStep1 = () => {
    if (!orderSize || !purchaseIntent) {
      toast.error("اندازه سفارش و قصد خرید الزامی است");
      return;
    }
    save(
      { order_size: orderSize, purchase_intent: purchaseIntent },
      step1Note,
      "شرح درخواست - مرحله ۱",
      1
    );
  };

  const saveStep2 = () => {
    if (!interactionType) {
      toast.error("نوع تعامل ترجیحی الزامی است");
      return;
    }
    save(
      { preferred_interaction_type: interactionType },
      step2Note,
      "شرح درخواست - مرحله ۲",
      2
    );
  };

  const saveStep3 = () => {
    const payload: LeadWizardPayload = {};
    if (interactionType === "showroom") {
      if (!showroomSlotId) {
        toast.error("انتخاب زمان شوروم الزامی است");
        return;
      }
      payload.showroom_slot_id = showroomSlotId;
    } else if (interactionType === "customer_site") {
      if (!suggestedDate || !suggestedTime) {
        toast.error("تاریخ و ساعت پیشنهادی الزامی است");
        return;
      }
      payload.customer_site_suggested_date = suggestedDate;
      payload.customer_site_suggested_time = suggestedTime;
      payload.customer_site_address = siteAddress.trim() || null;
    } else if (interactionType === "fast_track") {
      const valid = products.filter((p) => p.bundle_id > 0);
      if (valid.length === 0) {
        toast.error("حداقل یک محصول الزامی است");
        return;
      }
      payload.requested_products = valid.map((p) => ({
        bundle_id: p.bundle_id,
        quantity: p.quantity,
        bundle_needed_date: p.bundle_needed_date || null,
      }));
    }
    saveWizardLead.mutate(
      { id: leadId, payload },
      {
        onSuccess: () => {
          toast.success("ذخیره شد");
        },
        onError: () => toast.error("خطا در ذخیره"),
      }
    );
  };

  const sendForSale = () => {
    completeLead.mutate(
      {
        id: leadId,
        payload: {
          order_size: orderSize,
          purchase_intent: purchaseIntent,
          preferred_interaction_type: interactionType,
          showroom_slot_id:
            interactionType === "showroom" ? showroomSlotId : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("لید برای فروش ارسال شد");
          router.push("/dashboard/marketing/cartable");
        },
        onError: () => toast.error("اطلاعات ناقص است یا خطایی رخ داد"),
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تکمیل اطلاعات لید"
        description={lead.organization_name ?? undefined}
      />

      <LeadInfoSection lead={lead} />

      <ol className="flex flex-wrap items-center gap-2">
        {STEPS.map((label, i) => {
          const active = i === current;
          const done = i < current;
          const allowed = canEnter(i);
          return (
            <li key={label} className="flex items-center gap-2">
              <button
                type="button"
                disabled={!allowed}
                onClick={() => allowed && setCurrent(i)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-main-600 text-white"
                    : done
                      ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200"
                      : "bg-gray-100 text-gray-500",
                  !allowed && "cursor-not-allowed opacity-50"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    active
                      ? "bg-white/25"
                      : done
                        ? "bg-main-600 text-white"
                        : "bg-gray-300 text-gray-600"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < STEPS.length - 1 && <span className="h-px w-4 bg-gray-300" />}
            </li>
          );
        })}
      </ol>

      <div className="rounded-xl border border-gray-200 p-6">
        {current === 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="اندازه سفارش *">
                <Select
                  instanceId="funnel-order-size"
                  placeholder="انتخاب کنید..."
                  options={[...ORDER_SIZES]}
                  value={ORDER_SIZES.find((o) => o.value === orderSize) ?? null}
                  onChange={(opt) => setOrderSize(opt?.value ?? "")}
                />
              </FormField>
              <FormField label="قصد خرید *">
                <Select
                  instanceId="funnel-purchase-intent"
                  placeholder="انتخاب کنید..."
                  options={[...PURCHASE_INTENTS]}
                  value={
                    PURCHASE_INTENTS.find((o) => o.value === purchaseIntent) ??
                    null
                  }
                  onChange={(opt) => setPurchaseIntent(opt?.value ?? "")}
                />
              </FormField>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="gray">مجموع امتیازات مشتری: {lead.score ?? 0}</Badge>
              <Badge tone="amber">
                سطح مشتری: {lead.level_label ?? "—"}
              </Badge>
            </div>

            <FormField label="توضیحات مربوط به درخواست ارائه شده از طرف لید *">
              <Textarea
                rows={4}
                placeholder="توضیحات مربوط به درخواست ارائه شده از طرف لید"
                value={step1Note}
                onChange={(e) => setStep1Note(e.target.value)}
              />
            </FormField>

            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={saveStep1}
                disabled={saveWizardLead.isPending}
              >
                ذخیره مرحله
              </Button>
            </div>
          </div>
        )}

        {current === 1 && (
          <div className="space-y-6">
            <FormField label="نوع تعامل ترجیحی *">
              <Select
                instanceId="funnel-interaction"
                placeholder="انتخاب کنید..."
                options={[...INTERACTION_TYPES]}
                value={
                  INTERACTION_TYPES.find((o) => o.value === interactionType) ??
                  null
                }
                onChange={(opt) => setInteractionType(opt?.value ?? "")}
              />
            </FormField>

            <FormField label="توضیحات مربوط به درخواست ارائه شده از طرف لید *">
              <Textarea
                rows={4}
                placeholder="اگر چیزی نوشته از قبل هم نمایش بده"
                value={step2Note}
                onChange={(e) => setStep2Note(e.target.value)}
              />
            </FormField>

            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={saveStep2}
                disabled={saveWizardLead.isPending}
              >
                ذخیره مرحله
              </Button>
            </div>
          </div>
        )}

        {current === 2 && (
          <div className="space-y-6">
            {interactionType === "showroom" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  ثبت زمان بازدید مشتری از شوروم
                </h3>

                {days.length === 0 ? (
                  <p className="text-xs text-gray-400">
                    زمان قابل رزروی برای شوروم ثبت نشده است.
                  </p>
                ) : (
                  <Swiper
                    modules={[FreeMode]}
                    dir="rtl"
                    slidesPerView="auto"
                    spaceBetween={8}
                    freeMode
                    className="!pb-2"
                  >
                    {days.map((day) => {
                      const disabled = day.is_holiday || day.is_closed;
                      const active = selectedDay?.date === day.date;
                      return (
                        <SwiperSlide key={day.date} className="!w-auto">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              setShowroomDate(day.date);
                              setShowroomSlotId(null);
                            }}
                            className={cn(
                              "flex min-w-24 flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-colors",
                              active
                                ? "border-main-600 bg-main-50 text-main-700"
                                : "border-gray-200 text-gray-700 hover:border-gray-300",
                              disabled && "cursor-not-allowed opacity-40"
                            )}
                          >
                            <span className="text-xs text-gray-500">
                              {day.week_day}
                            </span>
                            <span className="text-sm font-semibold">
                              {formatDayLabel(day.date)}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              {day.is_holiday
                                ? "روز تعطیل"
                                : day.is_closed
                                  ? "بسته"
                                  : `${day.free_count} زمان خالی`}
                            </span>
                          </button>
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>
                )}

                {selectedDay &&
                  (daySlots.length === 0 ? (
                    <p className="text-xs text-gray-400">
                      اسلاتی برای این تاریخ ثبت نشده است.
                    </p>
                  ) : (
                    <Swiper
                      modules={[FreeMode]}
                      dir="rtl"
                      slidesPerView="auto"
                      spaceBetween={8}
                      freeMode
                      className="!pb-2"
                    >
                      {daySlots
                        .filter(
                          (slot) =>
                            slot.status !== "holiday" &&
                            slot.status !== "closed"
                        )
                        .map((slot) => {
                          const selectable = slot.status === "available";
                          return (
                            <SwiperSlide key={slot.id} className="!w-auto">
                              <button
                                type="button"
                                disabled={!selectable}
                                onClick={() => setShowroomSlotId(slot.id)}
                                className={cn(
                                  "min-w-20 rounded-xl border px-3 py-3 text-center transition-colors",
                                  showroomSlotId === slot.id
                                    ? "border-main-600 bg-main-50 text-main-700"
                                    : "border-gray-200 text-gray-700 hover:border-gray-300",
                                  !selectable && "cursor-not-allowed opacity-40"
                                )}
                              >
                                <span className="block text-sm font-semibold">
                                  {slot.start_time}
                                </span>
                                <span className="block text-[10px] text-gray-500">
                                  {slot.status === "available"
                                    ? "آزاد"
                                    : slot.status === "blocked"
                                      ? "مسدود"
                                      : slot.status === "reserved"
                                        ? "رزرو موقت"
                                        : "رزرو شده"}
                                </span>
                              </button>
                            </SwiperSlide>
                          );
                        })}
                    </Swiper>
                  ))}
              </div>
            )}

            {interactionType === "customer_site" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  ثبت زمان بازدید حضوری
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="تاریخ پیشنهادی مشتری *">
                    <DateField value={suggestedDate} onChange={setSuggestedDate} />
                  </FormField>
                  <FormField label="ساعت پیشنهادی *">
                    <Input
                      dir="ltr"
                      placeholder="مثال: 14:30"
                      value={suggestedTime}
                      onChange={(e) => setSuggestedTime(e.target.value)}
                    />
                  </FormField>
                </div>
                <FormField label="آدرس مشتری">
                  <Textarea
                    rows={3}
                    placeholder="آدرس کامل محل ملاقات"
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                  />
                </FormField>
                {customer?.addresses?.length ? (
                  <div>
                    <p className="mb-2 text-xs text-gray-500">
                      آدرس پیش‌فرض از CRM
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {customer.addresses.map((address, i) => (
                        <button
                          key={address.id ?? i}
                          type="button"
                          onClick={() => setSiteAddress(address.address_detail)}
                          className="rounded-lg border border-gray-200 p-3 text-right text-xs hover:border-main-500"
                        >
                          <span className="block font-medium text-gray-900">
                            {address.address_name}
                          </span>
                          <span className="text-gray-500">
                            {address.address_detail}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {interactionType === "fast_track" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">محصولات</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-gray-300"
                    onClick={() =>
                      setProducts((prev) => [
                        ...prev,
                        { bundle_id: 0, quantity: 1, bundle_needed_date: "" },
                      ])
                    }
                  >
                    <Plus className="h-4 w-4" />
                    محصول جدید
                  </Button>
                </div>
                {products.map((product, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-lg border border-gray-100 p-3"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <FormField label="انتخاب محصول *">
                        <Select
                          instanceId={`funnel-product-${index}`}
                          placeholder="انتخاب کنید..."
                          options={bundleOptions}
                          value={
                            bundleOptions.find(
                              (o) => o.value === product.bundle_id
                            ) ?? null
                          }
                          onChange={(opt) =>
                            setProducts((prev) =>
                              prev.map((p, i) =>
                                i === index
                                  ? { ...p, bundle_id: opt?.value ?? 0 }
                                  : p
                              )
                            )
                          }
                        />
                      </FormField>
                      <FormField label="تعداد *">
                        <Input
                          type="number"
                          dir="ltr"
                          value={product.quantity}
                          onChange={(e) =>
                            setProducts((prev) =>
                              prev.map((p, i) =>
                                i === index
                                  ? { ...p, quantity: Number(e.target.value) || 1 }
                                  : p
                              )
                            )
                          }
                        />
                      </FormField>
                    </div>
                    <FormField label="تاریخ نیاز به محصول *">
                      <DateField
                        value={product.bundle_needed_date}
                        onChange={(value) =>
                          setProducts((prev) =>
                            prev.map((p, i) =>
                              i === index
                                ? { ...p, bundle_needed_date: value }
                                : p
                            )
                          )
                        }
                      />
                    </FormField>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setProducts((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        className="text-red-500 hover:text-red-700"
                        aria-label="حذف محصول"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!interactionType && (
              <p className="text-sm text-gray-500">
                ابتدا نوع تعامل ترجیحی را در مرحله قبل انتخاب کنید.
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                className="border border-gray-300"
                onClick={saveStep3}
                disabled={saveWizardLead.isPending || !interactionType}
              >
                ذخیره مرحله
              </Button>
              <Button
                variant="primary"
                onClick={sendForSale}
                disabled={completeLead.isPending || !step3Done}
              >
                {completeLead.isPending ? "در حال ارسال..." : "ارسال برای فروش"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex items-center",
          current === 0 ? "justify-end" : "justify-between"
        )}
      >
        {current > 0 && (
          <Button variant="ghost" onClick={() => setCurrent((c) => c - 1)}>
            <ChevronRight className="h-4 w-4" />
            مرحله قبل
          </Button>
        )}
        {current < STEPS.length - 1 && (
          <Button
            variant="primary"
            onClick={() => canEnter(current + 1) && setCurrent((c) => c + 1)}
            disabled={!canEnter(current + 1)}
          >
            مرحله بعد
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
