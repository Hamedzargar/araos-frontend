"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import {
  cn,
  FIELD_LIMITS,
  LANDLINE_PATTERN,
  MOBILE_PATTERN,
  onlyDigits,
  sanitizeEmail,
  toEnglishDigits,
} from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { InfoRow } from "@/components/ui/info-row";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import {
  canAccessCrmLeadCartable,
  canAccessMarketingCartable,
  canAccessMarketingLeads,
  canAccessSalesLeads,
  canAccessSalesMeetingsMy,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useCities,
  useCustomer,
  useStates,
} from "@/features/customers/hooks/use-customers";
import { useShowroomAvailability } from "@/features/showroom-slots/hooks/use-showroom-slots";
import {
  useLeadOptionChoices,
  useLeadOptionTypeInfo,
} from "@/features/lead-options/hooks/use-lead-options";
import { LEAD_OPTION_TYPE_LABELS } from "@/features/lead-options/types";
import { LEAD_STAGES, enumLabel } from "@/lib/enums";
import {
  LEAD_QUERY_KEYS,
  useLead,
  useLeadCategories,
  useLeadItems,
  useLeadMutations,
} from "../hooks/use-leads";
import { leadService, type LeadAdvancePayload } from "../services/lead.service";
import { LeadInfoSection } from "./lead-info-section";
import { DiscrepancyReviewCard } from "./discrepancy-review-card";
import { LeadNotesFeed } from "./lead-notes-feed";
import { LeadItemsPanel } from "./lead-items-panel";
import { SendToColdModal } from "@/features/sales/components/send-to-cold-modal";
import { useSalesLeadMutations } from "@/features/sales/hooks/use-sales";
import { getApiErrorMessage } from "@/lib/api-error";

const FLOW = [
  "funnel_1_1",
  "funnel_2_1",
  "funnel_2_2",
  "funnel_3",
  "funnel_4",
  "funnel_5",
] as const;

const FLOW_STAGE_LABELS: Record<string, string> = {
  funnel_1_1: "قیف ۱-۱",
  funnel_2_1: "Funnel 2-1",
  funnel_2_2: "Funnel 2-2",
  funnel_3: "Funnel 3",
  funnel_4: "پیش‌فاکتور",
  funnel_5: "پیش‌فاکتور رسمی",
};

const TERMINAL = ["invoiced", "cold_pool", "death_pool", "cancelled"];

// sady: نمایش بج امتیاز/سطح در همه مراحل Funnel (۲-۱ تا ۵)
const FUNNEL_BADGE_STAGES = [
  "funnel_2_1",
  "funnel_2_2",
  "funnel_3",
  "funnel_4",
  "funnel_5",
];

const MARKETING_STAGES = ["lead", "funnel_1_1", "funnel_2_1", "funnel_2_2"];
const SALE_STAGES = ["funnel_3", "funnel_4", "funnel_5"];

const PHONE_TYPE_OPTIONS = [
  { value: "phone", label: "همراه" },
  { value: "fixed", label: "ثابت" },
] as const;

interface AdditionalPhone {
  type: "phone" | "fixed";
  number: string;
  extension: string;
}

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

/** Groups typed digits into `hh:mm` (e.g. "1430" → "14:30"). */
function formatTimeInput(raw: string) {
  const digits = toEnglishDigits(raw).replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** Step heading: Persian action title + LTR funnel badge. */
function StepTitle({ title, stage }: { title: string; stage: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span>{title}</span>
      <Badge tone="gray">
        <span dir="auto">{stage}</span>
      </Badge>
    </span>
  );
}

export function LeadFunnelWizard({
  leadId,
  mode = "marketing",
}: {
  leadId: number;
  mode?: "marketing" | "sales";
}) {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canAccessMarketing = canAccessMarketingCartable(permissions);
  const canAccessCrm = canAccessCrmLeadCartable(permissions);
  // sady: کارشناس CRM بعد از تحویل به فروش باید به کارتابل CRM خودش برگردد
  const cartableHref = canAccessMarketing
    ? "/dashboard/marketing/cartable"
    : canAccessCrm
      ? "/dashboard/crm/leads"
      : canAccessMarketingLeads(permissions)
        ? "/dashboard/marketing/leads"
        : "/dashboard";
  const afterColdPoolHref =
    mode === "sales"
      ? canAccessSalesMeetingsMy(permissions)
        ? "/dashboard/sales/meetings"
        : canAccessSalesLeads(permissions)
          ? "/dashboard/sales/leads"
          : "/dashboard"
      : canAccessCrm && !canAccessMarketing
        ? "/dashboard/crm/leads"
        : "/dashboard/marketing/leads";
  const { data: lead, isLoading } = useLead(leadId);
  const { data: itemsData } = useLeadItems(leadId);
  const {
    advanceLead,
    saveInformationGate,
    rejectLead: rejectMarketingLead,
  } = useLeadMutations();
  const { rejectLead } = useSalesLeadMutations();
  const [coldModalMode, setColdModalMode] = useState<
    "cold" | "not_interested" | null
  >(null);
  const { data: categories } = useLeadCategories();
  const { data: customer } = useCustomer(lead?.customer_id ?? 0);
  const { data: availability } = useShowroomAvailability();
  const { data: states } = useStates();
  const connectionTypeOptions = useLeadOptionChoices("connection_type");
  const positionOptions = useLeadOptionChoices("organizational_position");
  const industryOptions = useLeadOptionChoices("industry");
  const orderSizeOptions = useLeadOptionChoices("order_size");
  const purchaseIntentOptions = useLeadOptionChoices("purchase_intent");
  const industryInfo = useLeadOptionTypeInfo("industry");
  const positionInfo = useLeadOptionTypeInfo("organizational_position");
  const orderSizeInfo = useLeadOptionTypeInfo("order_size");
  const purchaseIntentInfo = useLeadOptionTypeInfo("purchase_intent");
  const connectionTypeInfo = useLeadOptionTypeInfo("connection_type");

  const [hydrated, setHydrated] = useState(false);
  const [customerHydrated, setCustomerHydrated] = useState(false);
  const [orderSize, setOrderSize] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState("");
  const [connectionType, setConnectionType] = useState("");
  const [suggestedDate, setSuggestedDate] = useState("");
  const [suggestedTime, setSuggestedTime] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [showroomSlotId, setShowroomSlotId] = useState<number | null>(null);
  const [showroomDate, setShowroomDate] = useState("");
  const [requestCategoryId, setRequestCategoryId] = useState<number | null>(null);
  const [requestTitle, setRequestTitle] = useState("");
  const [purchaseVolume, setPurchaseVolume] = useState("");
  const [totalBudget, setTotalBudget] = useState("");

  // Funnel 1-1 → 2-1 (contact + customer + default address)
  const [contactPhone, setContactPhone] = useState("");
  const [contactPhoneType, setContactPhoneType] = useState<"phone" | "fixed">(
    "phone"
  );
  const [contactPhoneExtension, setContactPhoneExtension] = useState("");
  const [organizationalPosition, setOrganizationalPosition] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [industry, setIndustry] = useState("");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [otherValues, setOtherValues] = useState<Record<string, string>>({});
  const [numberOfEmployees, setNumberOfEmployees] = useState("");
  const [organizationEmail, setOrganizationEmail] = useState("");
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [addressDetail, setAddressDetail] = useState("");
  const [additionalPhones, setAdditionalPhones] = useState<AdditionalPhone[]>(
    []
  );
  const [showAdditionalPhones, setShowAdditionalPhones] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deliveryNote, setDeliveryNote] = useState("");
  const [itemsNote, setItemsNote] = useState("");
  // sady: گیت یک‌باره اطلاعات و تب‌های داخل Funnel 3
  const [infoCorrect, setInfoCorrect] = useState<"yes" | "no" | null>(null);
  const [discrepancyNotes, setDiscrepancyNotes] = useState("");
  const [funnel3Tab, setFunnel3Tab] = useState<"items" | "purchase">("items");

  const { data: cities } = useCities(stateId ?? undefined);

  // sady: گارد SLA مارکتینگ/CRM — اگر مهلت مرحله گذشته باشد advance با 422 رد می‌شود
  const queryClient = useQueryClient();
  const slaGuarded =
    mode !== "sales" &&
    (lead?.stage === "funnel_1_1" ||
      lead?.stage === "funnel_2_1" ||
      lead?.stage === "funnel_2_2");
  const slaDeadlineMs = lead?.sla_deadline
    ? new Date(lead.sla_deadline).getTime()
    : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (
      !slaGuarded ||
      slaDeadlineMs == null ||
      Number.isNaN(slaDeadlineMs)
    ) {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [slaGuarded, slaDeadlineMs]);
  const slaOverdue =
    slaGuarded &&
    slaDeadlineMs != null &&
    !Number.isNaN(slaDeadlineMs) &&
    slaDeadlineMs - now <= 0;
  useEffect(() => {
    // sady: با پایان مهلت، لید دوباره واکشی می‌شود تا انتقال احتمالی به استخر سرد دیده شود
    if (slaOverdue) {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(leadId),
      });
    }
  }, [slaOverdue, queryClient, leadId]);

  const today = useMemo(
    () =>
      toEnglishDigits(
        new DateObject({ calendar: persian, locale: persian_fa }).format(
          "YYYY/MM/DD"
        )
      ),
    []
  );

  if (lead && !hydrated) {
    setHydrated(true);
    setOrderSize(lead.order_size ?? "");
    setPurchaseIntent(lead.purchase_intent ?? "");
    setConnectionType(lead.connection_type ?? "");
    setSuggestedDate(lead.customer_site_suggested_date ?? "");
    setSuggestedTime(lead.customer_site_suggested_time ?? "");
    setSiteAddress(lead.customer_site_address ?? "");
    setShowroomSlotId(lead.showroom_slot_id ?? null);
    setRequestCategoryId(lead.request_category?.id ?? null);
    setRequestTitle(lead.request_title ?? "");
    setPurchaseVolume(
      lead.purchase_volume != null ? String(lead.purchase_volume) : ""
    );
    setTotalBudget(
      lead.total_budget != null ? String(lead.total_budget) : ""
    );
    setContactPhone(lead.phone ?? "");
    setContactPhoneType(lead.phone_type ?? "phone");
    setContactPhoneExtension(lead.phone_extension ?? "");
    setOrganizationalPosition(lead.organizational_position ?? "");
    setOtherValues(lead.other_values ?? {});
    setContactEmail(sanitizeEmail(lead.email));
    setAdditionalPhones(
      (lead.phones ?? [])
        .filter((p) => !p.is_default)
        .map((p) => ({
          type: p.type,
          number: p.number,
          extension: p.extension ?? "",
        }))
    );
    setShowAdditionalPhones(
      (lead.phones ?? []).some((p) => !p.is_default)
    );
  }

  if (customer && !customerHydrated) {
    setCustomerHydrated(true);
    const defaultAddress =
      customer.addresses?.find((a) => a.is_default) ?? customer.addresses?.[0];
    setIndustry(customer.industry ?? "");
    setOtherIndustry(customer.other_industry ?? customer.other_values?.industry ?? "");
    setOtherValues((prev) => ({
      ...prev,
      ...(customer.other_values ?? {}),
    }));
    setNumberOfEmployees(
      customer.number_of_employees != null
        ? String(customer.number_of_employees)
        : ""
    );
    setOrganizationEmail(sanitizeEmail(customer.email));
    if (defaultAddress) {
      setStateId(defaultAddress.state_id ?? null);
      setCityId(defaultAddress.city_id ?? null);
      setAddressDetail(defaultAddress.address_detail ?? "");
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!lead) return null;

  if (lead.can_manage === false) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title={lead.full_name ?? `لید #${lead.id}`}
          description={lead.organization_name ?? "جزئیات لید"}
        />
        <DiscrepancyReviewCard lead={lead} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {lead.is_pending_assignment
                ? "این لید در انتظار تخصیص کارشناس است؛ فعلاً فقط قابل مشاهده و تخصیص است."
                : "شما مجاز به ویرایش این لید نیستید."}
            </div>
            <Button
              variant="outline"
              onClick={() => router.push(`/dashboard/marketing/leads/${leadId}`)}
            >
              بازگشت به جزئیات
            </Button>
          </div>
          <LeadNotesFeed leadId={leadId} />
        </div>
      </div>
    );
  }

  const stage = lead.stage ?? "";
  const currentIndex = FLOW.indexOf(stage as (typeof FLOW)[number]);
  const isTerminal = TERMINAL.includes(stage);
  const customerLocked = lead.customer_locked ?? false;
  const hasItems = (itemsData?.items?.length ?? 0) > 0;
  const hasCompletedMeeting = lead.has_completed_meeting === true;
  // sady: فست‌ترک مرحله «حضور یافت» ندارد و مستقیم وارد Funnel 3 می‌شود
  const funnel3Ready =
    hasCompletedMeeting || lead.connection_type === "fast_track";

  const isNotInterestedMode = coldModalMode === "not_interested";

  const funnel3Action = (
    <>
      {/* sady: در فروش، دکمه لغو و ارسال به استخر سرد فقط بعد از انجام جلسه (یا فست‌ترک) */}
      {!(mode === "sales" && hasItems && !funnel3Ready) && (
        <div className="flex justify-end border-t border-gray-200 pt-4">
          {hasItems ? (
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600"
              onClick={() => setColdModalMode("cold")}
            >
              لغو و ارسال به استخر سرد
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600"
              onClick={() => setColdModalMode("not_interested")}
            >
              عدم علاقه
            </Button>
          )}
        </div>
      )}

      <SendToColdModal
        open={coldModalMode !== null}
        onClose={() => setColdModalMode(null)}
        description={lead.full_name ?? undefined}
        title={
          isNotInterestedMode
            ? "عدم علاقه مشتری به کالا/محصولات"
            : "لغو و ارسال به استخر سرد"
        }
        reasonsContext={isNotInterestedMode ? "lead_not_interested" : "lead"}
        submitLabel={isNotInterestedMode ? "ثبت عدم علاقه" : "تایید"}
        isLoading={rejectLead.isPending}
        onSubmit={(payload) =>
          rejectLead.mutate(
            { leadId, payload },
            {
              onSuccess: () => {
                toast.success(
                  isNotInterestedMode
                    ? "عدم علاقه ثبت و لید به استخر سرد منتقل شد"
                    : "لید به استخر سرد منتقل شد"
                );
                setColdModalMode(null);
                router.push(afterColdPoolHref);
              },
              onError: (error) =>
                toast.error(
                  getApiErrorMessage(error, "خطا در ارسال به استخر سرد")
                ),
            }
          )
        }
      />
    </>
  );

  const marketingColdAction = (
    <>
      <div className="flex justify-end border-t border-gray-200 pt-4">
        <Button
          type="button"
          variant="outline"
          className="border-red-200 text-red-600"
          onClick={() => setColdModalMode("cold")}
        >
          لغو و ارسال به استخر سرد
        </Button>
      </div>

      <SendToColdModal
        open={coldModalMode === "cold"}
        onClose={() => setColdModalMode(null)}
        description={lead.full_name ?? undefined}
        title="لغو و ارسال به استخر سرد"
        reasonsContext="lead"
        submitLabel="تایید"
        isLoading={rejectMarketingLead.isPending}
        onSubmit={(payload) =>
          rejectMarketingLead.mutate(
            { id: leadId, payload },
            {
              onSuccess: () => {
                toast.success("لید به استخر سرد منتقل شد");
                setColdModalMode(null);
                router.push(afterColdPoolHref);
              },
              onError: (error) =>
                toast.error(
                  getApiErrorMessage(error, "خطا در ارسال به استخر سرد")
                ),
            }
          )
        }
      />
    </>
  );

  const categoryOptions = (categories ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const stateOptions = (states ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));

  const cityOptions = (cities ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const days = availability ?? [];
  const selectedDay =
    days.find((day) => day.date === showroomDate) ??
    days.find((day) => day.slots.some((slot) => slot.id === showroomSlotId));
  const daySlots = selectedDay?.slots ?? [];

  const advance = (
    payload: LeadAdvancePayload,
    successMessage: string,
    redirectTo?: string
  ) => {
    advanceLead.mutate(
      { id: leadId, payload },
      {
        onSuccess: () => {
          setErrors({});
          toast.success(successMessage);
          if (redirectTo) router.push(redirectTo);
        },
        onError: (error) => {
          const err = error as {
            response?: { data?: { errors?: Record<string, string[]> } };
          };
          const backendErrors = err.response?.data?.errors;
          let firstMessage: string | undefined;
          if (backendErrors) {
            const mapped: Record<string, string> = {};
            Object.entries(backendErrors).forEach(([key, value]) => {
              mapped[key] = value[0];
              firstMessage = firstMessage ?? value[0];
            });
            setErrors(mapped);
          }
          // sady: نمایش پیام واقعی خطای بک‌اند به‌جای پیام عمومی
          const responseMessage = (
            error as { response?: { data?: { message?: string } } }
          )?.response?.data?.message;
          toast.error(
            firstMessage ??
              responseMessage ??
              "اطلاعات ناقص است یا خطایی رخ داد"
          );
        },
      }
    );
  };

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const setOtherValue = (type: string, value: string) =>
    setOtherValues((prev) => ({ ...prev, [type]: value }));

  const otherInfoByType: Record<
    string,
    { allows_other: boolean } | undefined
  > = {
    industry: industryInfo,
    organizational_position: positionInfo,
    order_size: orderSizeInfo,
    purchase_intent: purchaseIntentInfo,
    connection_type: connectionTypeInfo,
  };

  const buildOtherValues = (): Record<string, string> | null => {
    const out: Record<string, string> = {};
    const put = (key: string, value?: string | null) => {
      if (!value?.trim()) return;
      if (otherInfoByType[key]?.allows_other === false) return;
      out[key] = value.trim();
    };
    put("industry", otherIndustry);
    Object.entries(otherValues).forEach(([key, value]) => {
      if (key !== "industry") put(key, value);
    });
    return Object.keys(out).length ? out : null;
  };

  const validateFunnel11 = () => {
    const next: Record<string, string> = {};
    if (!contactPhone.trim()) next.phone = "شماره تماس رابط الزامی است";
    else if (
      contactPhoneType === "fixed" &&
      !LANDLINE_PATTERN.test(contactPhone.trim())
    )
      next.phone = "تلفن ثابت باید ۱۰ تا ۱۱ رقم و با ۰ شروع شود";
    else if (
      contactPhoneType === "phone" &&
      !MOBILE_PATTERN.test(contactPhone.trim())
    )
      next.phone = "شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود";
    if (
      contactPhoneType === "fixed" &&
      contactPhoneExtension.trim() &&
      !/^\d{1,5}$/.test(contactPhoneExtension.trim())
    )
      next.phone_extension = "داخلی باید حداکثر ۵ رقم باشد";
    additionalPhones.forEach((row, index) => {
      const number = row.number.trim();
      if (!number) {
        next[`phones.${index}.number`] = "شماره الزامی است";
      } else if (row.type === "phone" && !MOBILE_PATTERN.test(number)) {
        next[`phones.${index}.number`] =
          "شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود";
      } else if (row.type === "fixed" && !LANDLINE_PATTERN.test(number)) {
        next[`phones.${index}.number`] =
          "تلفن ثابت باید ۱۰ تا ۱۱ رقم و با ۰ شروع شود";
      }
      if (row.type === "fixed" && row.extension.trim() && !/^\d{1,5}$/.test(row.extension.trim())) {
        next[`phones.${index}.extension`] = "داخلی باید حداکثر ۵ رقم باشد";
      }
    });
    if (!organizationalPosition)
      next.organizational_position = "سمت سازمانی رابط الزامی است";
    else if (
      organizationalPosition === "other" &&
      !otherValues.organizational_position?.trim()
    )
      next.organizational_position = "سایر سمت سازمانی الزامی است";
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (contactEmail.trim() && !emailRe.test(contactEmail.trim()))
      next.contact_email = "ایمیل رابط معتبر نیست";
    if (!customerLocked) {
      if (!industry) next.industry = "حوزه کاری / صنعت الزامی است";
      if (industry === "other" && !otherIndustry.trim())
        next.other_industry = "سایر صنعت الزامی است";
      if (cityId == null) next.city_id = "شهر الزامی است";
      if (!addressDetail.trim()) next.address_detail = "آدرس الزامی است";
      if (organizationEmail.trim() && !emailRe.test(organizationEmail.trim()))
        next.organization_email = "ایمیل سازمانی معتبر نیست";
      if (numberOfEmployees.trim() && !/^\d+$/.test(numberOfEmployees.trim()))
        next.number_of_employees = "تعداد کارکنان باید عدد باشد";
    }
    additionalPhones.forEach((row, index) => {
      if (!row.number.trim())
        next[`phones.${index}.number`] = "شماره الزامی است";
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const deliverToSales = async () => {
    const next: Record<string, string> = {};
    // sady: بدون انتخاب روش جلسه تحویل به فروش مجاز نیست
    if (!connectionType.trim()) {
      next.connection_type = "انتخاب نوع ارتباط الزامی است";
    }
    if (
      connectionType === "customer_site" &&
      suggestedDate &&
      suggestedDate < today
    ) {
      next.customer_site_suggested_date =
        "تاریخ پیشنهادی نمی‌تواند قبل از امروز باشد";
    }
    if (
      connectionType === "other" &&
      !otherValues.connection_type?.trim()
    ) {
      next.connection_type = "نوع ارتباط (سایر) را وارد کنید";
    }
    // sady: انتخاب زمان شوروم یا اطلاعات مراجعه حضوری الزامی است
    if (connectionType === "showroom" && !showroomSlotId) {
      next.showroom_slot_id = "انتخاب بازه زمانی شوروم الزامی است";
    }
    if (connectionType === "customer_site") {
      if (!suggestedDate.trim()) {
        next.customer_site_suggested_date = "تاریخ پیشنهادی الزامی است";
      }
      if (!suggestedTime.trim()) {
        next.customer_site_suggested_time = "ساعت پیشنهادی الزامی است";
      }
      if (!siteAddress.trim()) {
        next.customer_site_address = "آدرس مشتری الزامی است";
      }
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      toast.error(Object.values(next)[0]);
      return;
    }
    setErrors({});
    const note = deliveryNote.trim();
    if (note) {
      await leadService
        .createNote(leadId, { body: note })
        .catch(() => undefined);
    }
    advance(
      {
        connection_type: connectionType,
        customer_site_suggested_date: suggestedDate || null,
        customer_site_suggested_time: suggestedTime || null,
        customer_site_address: siteAddress || null,
        showroom_slot_id:
          connectionType === "showroom" ? showroomSlotId : null,
        other_values: buildOtherValues() ?? undefined,
      },
      "لید به فروش تحویل داده شد",
      cartableHref
    );
  };

  // sady: ذخیره یک‌باره گیت «آیا اطلاعات درست است؟» در سیستم
  const handleGateSubmit = () => {
    if (!infoCorrect) {
      toast.error("لطفاً به سؤال صحت اطلاعات پاسخ دهید");
      return;
    }
    if (infoCorrect === "no" && !discrepancyNotes.trim()) {
      toast.error("توضیحات مغایرت الزامی است");
      return;
    }
    saveInformationGate.mutate(
      {
        id: leadId,
        payload: {
          information_discrepancy: infoCorrect === "no",
          information_discrepancy_notes:
            infoCorrect === "no" ? discrepancyNotes.trim() : null,
        },
      },
      {
        onSuccess: () => toast.success("اطلاعات ثبت شد"),
        onError: () => toast.error("خطا در ثبت اطلاعات"),
      }
    );
  };

  const connectionFields = (
    <div className="space-y-4">
      <FormField label="نوع ارتباط *" error={errors.connection_type}>
        <Select
          instanceId="funnel-connection"
          placeholder="انتخاب کنید..."
          options={connectionTypeOptions}
          value={
            connectionTypeOptions.find((o) => o.value === connectionType) ?? null
          }
          onChange={(opt) => {
            const value = opt?.value ?? "";
            setConnectionType(value);
            clearError("connection_type");
            if (value !== "other") setOtherValue("connection_type", "");
          }}
        />
        {connectionType === "other" && (
          <Input
            className="mt-2"
            placeholder={`${LEAD_OPTION_TYPE_LABELS.connection_type} (سایر)`}
            value={otherValues.connection_type ?? ""}
            onChange={(e) => setOtherValue("connection_type", e.target.value)}
          />
        )}
      </FormField>

      {connectionType === "showroom" && (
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
                        clearError("showroom_slot_id");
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

          {errors.showroom_slot_id && (
            <p className="text-xs text-red-500">{errors.showroom_slot_id}</p>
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
                      slot.status !== "holiday" && slot.status !== "closed"
                  )
                  .map((slot) => {
                    const selectable = slot.status === "available";
                    return (
                      <SwiperSlide key={slot.id} className="!w-auto">
                        <button
                          type="button"
                          disabled={!selectable}
                          onClick={() => {
                            setShowroomSlotId(slot.id);
                            clearError("showroom_slot_id");
                          }}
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

      {connectionType === "customer_site" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="تاریخ پیشنهادی *"
            error={errors.customer_site_suggested_date}
          >
            <DateField
              value={suggestedDate}
              onChange={(value) => {
                setSuggestedDate(value);
                clearError("customer_site_suggested_date");
              }}
              minDate={today}
            />
          </FormField>
          <FormField
            label="ساعت پیشنهادی *"
            error={errors.customer_site_suggested_time}
          >
            <Input
              dir="ltr"
              inputMode="numeric"
              maxLength={5}
              placeholder="مثال: 14:30"
              value={suggestedTime}
              onChange={(e) => {
                setSuggestedTime(formatTimeInput(e.target.value));
                clearError("customer_site_suggested_time");
              }}
            />
          </FormField>
          <FormField
            label="آدرس مشتری *"
            className="sm:col-span-2"
            error={errors.customer_site_address}
          >
            <Textarea
              rows={3}
              placeholder="آدرس کامل محل ملاقات"
              value={siteAddress}
              onChange={(e) => {
                setSiteAddress(e.target.value);
                clearError("customer_site_address");
              }}
            />
          </FormField>
        </div>
      )}
    </div>
  );

  const renderStage = () => {
    if (mode === "sales" && MARKETING_STAGES.includes(stage)) {
      return (
        <SectionCard title="در انتظار تحویل به فروش">
          <p className="text-sm text-gray-600">
            این لید هنوز در مرحله مارکتینگ است و در کارتابل فروش قابل اقدام
            نیست.
          </p>
        </SectionCard>
      );
    }

    if (mode === "marketing" && SALE_STAGES.includes(stage) && !isTerminal) {
      return (
        <SectionCard title="تحویل به فروش">
          <p className="text-sm text-gray-600">
            این لید به فروش تحویل داده شده است و در کارتابل فروش قابل پیگیری
            است.
          </p>
        </SectionCard>
      );
    }

    if (stage === "lead") {
      return (
        <SectionCard title="ارزیابی لید و مشتری">
          <p className="mb-4 text-sm text-gray-600">
            این لید در مرحله ارزیابی است. ابتدا آن را ارزیابی و به Funnel وارد کنید.
          </p>
          <Link
            href={`/dashboard/marketing/input-requests/${leadId}`}
            className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-main-700"
          >
            رفتن به ارزیابی
          </Link>
        </SectionCard>
      );
    }

    if (isTerminal) {
      return (
        <SectionCard title="مرحله نهایی">
          <p className="text-sm text-gray-600">
            این لید در مرحله «{enumLabel(LEAD_STAGES, stage)}» است و اقدام
            فعالی ندارد.
          </p>
        </SectionCard>
      );
    }

    if (stage === "funnel_1_1") {
      return (
        <SectionCard
          title={<StepTitle title="تکمیل اطلاعات" stage="قیف ۱-۱" />}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="شماره تماس رابط *"
                className="sm:col-span-2"
                error={errors.phone}
              >
                <div className="space-y-2">
                  <SegmentedControl
                    options={PHONE_TYPE_OPTIONS}
                    value={contactPhoneType}
                    onChange={(value) => {
                      setContactPhoneType(value);
                      if (value !== "fixed") setContactPhoneExtension("");
                    }}
                  />
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.landline}
                    placeholder={
                      contactPhoneType === "fixed" ? "شماره ثابت" : "شماره همراه"
                    }
                    value={contactPhone}
                    onChange={(e) => {
                      setContactPhone(
                        onlyDigits(e.target.value, FIELD_LIMITS.landline)
                      );
                      clearError("phone");
                    }}
                  />
                  {contactPhoneType === "fixed" && (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      placeholder="داخلی (اختیاری)"
                      value={contactPhoneExtension}
                      onChange={(e) =>
                        setContactPhoneExtension(
                          onlyDigits(e.target.value, FIELD_LIMITS.extension)
                        )
                      }
                    />
                  )}

                  <div className="space-y-3 rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <Toggle
                        checked={showAdditionalPhones}
                        onChange={setShowAdditionalPhones}
                        label="شماره‌های تماس اضافی"
                      />
                      {showAdditionalPhones && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setAdditionalPhones((rows) => [
                              ...rows,
                              { type: "phone", number: "", extension: "" },
                            ])
                          }
                        >
                          افزودن شماره
                        </Button>
                      )}
                    </div>

                    {showAdditionalPhones &&
                      (additionalPhones.length === 0 ? (
                        <p className="text-xs text-gray-500">
                          شماره اضافی ثبت نشده است.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {additionalPhones.map((row, index) => (
                            <div
                              key={index}
                              className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-center"
                            >
                              <SegmentedControl
                                options={PHONE_TYPE_OPTIONS}
                                value={row.type}
                                onChange={(value) =>
                                  setAdditionalPhones((rows) =>
                                    rows.map((r, i) =>
                                      i === index
                                        ? {
                                            ...r,
                                            type: value,
                                            extension:
                                              value === "fixed"
                                                ? r.extension
                                                : "",
                                          }
                                        : r
                                    )
                                  )
                                }
                              />
                              <Input
                                dir="ltr"
                                inputMode="numeric"
                                maxLength={
                                  row.type === "fixed"
                                    ? FIELD_LIMITS.landline
                                    : FIELD_LIMITS.mobile
                                }
                                placeholder={
                                  row.type === "fixed"
                                    ? "شماره ثابت"
                                    : "شماره همراه"
                                }
                                value={row.number}
                                onChange={(e) => {
                                  const maxLength =
                                    row.type === "fixed"
                                      ? FIELD_LIMITS.landline
                                      : FIELD_LIMITS.mobile;
                                  setAdditionalPhones((rows) =>
                                    rows.map((r, i) =>
                                      i === index
                                        ? {
                                            ...r,
                                            number: onlyDigits(
                                              e.target.value,
                                              maxLength
                                            ),
                                          }
                                        : r
                                    )
                                  );
                                  clearError(`phones.${index}.number`);
                                }}
                              />
                              {row.type === "fixed" ? (
                                <Input
                                  dir="ltr"
                                  inputMode="numeric"
                                  maxLength={FIELD_LIMITS.extension}
                                  placeholder="داخلی (اختیاری)"
                                  value={row.extension}
                                  onChange={(e) => {
                                    setAdditionalPhones((rows) =>
                                      rows.map((r, i) =>
                                        i === index
                                          ? {
                                              ...r,
                                              extension: onlyDigits(
                                                e.target.value,
                                                FIELD_LIMITS.extension
                                              ),
                                            }
                                          : r
                                      )
                                    );
                                    clearError(`phones.${index}.extension`);
                                  }}
                                />
                              ) : (
                                <div />
                              )}
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                  setAdditionalPhones((rows) =>
                                    rows.filter((_, i) => i !== index)
                                  )
                                }
                              >
                                حذف
                              </Button>
                              {(errors[`phones.${index}.number`] ||
                                errors[`phones.${index}.extension`]) && (
                                <p className="text-xs text-red-500 sm:col-span-4">
                                  {errors[`phones.${index}.number`] ||
                                    errors[`phones.${index}.extension`]}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                  </div>
                </div>
              </FormField>

              <FormField
                label="سمت سازمانی رابط *"
                error={errors.organizational_position}
              >
                <Select
                  instanceId="funnel-position"
                  placeholder="انتخاب کنید..."
                  options={positionOptions}
                  value={
                    positionOptions.find(
                      (o) => o.value === organizationalPosition
                    ) ?? null
                  }
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setOrganizationalPosition(value);
                    if (value !== "other") {
                      setOtherValue("organizational_position", "");
                    }
                    clearError("organizational_position");
                  }}
                />
                {organizationalPosition === "other" && (
                  <Input
                    className="mt-2"
                    placeholder={`${LEAD_OPTION_TYPE_LABELS.organizational_position} (سایر)`}
                    value={otherValues.organizational_position ?? ""}
                    onChange={(e) =>
                      setOtherValue(
                        "organizational_position",
                        e.target.value
                      )
                    }
                  />
                )}
              </FormField>

              <FormField label="ایمیل رابط" error={errors.contact_email}>
                <Input
                  dir="ltr"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    clearError("contact_email");
                  }}
                />
              </FormField>

              <FormField label="حوزه کاری / صنعت *" error={errors.industry}>
                <Select
                  instanceId="funnel-industry"
                  isDisabled={customerLocked}
                  placeholder="انتخاب کنید..."
                  options={industryOptions}
                  value={industryOptions.find((o) => o.value === industry) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setIndustry(value);
                    clearError("industry");
                    if (value !== "other") {
                      setOtherIndustry("");
                      clearError("other_industry");
                    }
                  }}
                />
              </FormField>

              {industry === "other" && (
                <FormField label="سایر صنعت *" error={errors.other_industry}>
                  <Input
                    value={otherIndustry}
                    disabled={customerLocked}
                    onChange={(e) => {
                      setOtherIndustry(e.target.value);
                      clearError("other_industry");
                    }}
                  />
                </FormField>
              )}

              <FormField
                label="تعداد کارکنان"
                error={errors.number_of_employees}
              >
                {/* sady: تعداد کارکنان فقط رقم؛ ارقام فارسی/عربی به لاتین تبدیل می‌شوند */}
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  value={numberOfEmployees}
                  disabled={customerLocked}
                  onChange={(e) => {
                    setNumberOfEmployees(onlyDigits(e.target.value));
                    clearError("number_of_employees");
                  }}
                />
              </FormField>

              <FormField
                label="ایمیل سازمانی"
                error={errors.organization_email}
              >
                <Input
                  dir="ltr"
                  value={organizationEmail}
                  disabled={customerLocked}
                  onChange={(e) => {
                    setOrganizationEmail(e.target.value);
                    clearError("organization_email");
                  }}
                />
              </FormField>

              <FormField label="استان *">
                <Select
                  instanceId="funnel-state"
                  isClearable
                  isDisabled={customerLocked}
                  placeholder="انتخاب استان..."
                  options={stateOptions}
                  value={stateOptions.find((o) => o.value === stateId) ?? null}
                  onChange={(opt) => {
                    setStateId(opt?.value ?? null);
                    setCityId(null);
                  }}
                />
              </FormField>

              <FormField label="شهر *" error={errors.city_id}>
                <Select
                  instanceId="funnel-city"
                  isClearable
                  isDisabled={customerLocked}
                  placeholder={
                    stateId ? "انتخاب شهر..." : "ابتدا استان را انتخاب کنید"
                  }
                  options={cityOptions}
                  value={cityOptions.find((o) => o.value === cityId) ?? null}
                  onChange={(opt) => {
                    setCityId(opt?.value ?? null);
                    clearError("city_id");
                  }}
                />
              </FormField>

              <FormField
                label="آدرس *"
                className="sm:col-span-2"
                error={errors.address_detail}
              >
                <Textarea
                  rows={3}
                  value={addressDetail}
                  disabled={customerLocked}
                  onChange={(e) => {
                    setAddressDetail(e.target.value);
                    clearError("address_detail");
                  }}
                />
              </FormField>
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={() => {
                  if (!validateFunnel11()) return;
                  const payload: LeadAdvancePayload = {
                    phone: contactPhone,
                    phone_type: contactPhoneType,
                    phone_extension:
                      contactPhoneType === "fixed"
                        ? contactPhoneExtension || null
                        : null,
                    organizational_position: organizationalPosition,
                    contact_email: contactEmail || null,
                    phones: additionalPhones.map((p) => ({
                      type: p.type,
                      number: p.number,
                      extension:
                        p.type === "fixed" ? p.extension || null : null,
                    })),
                  };
                  if (!customerLocked) {
                    payload.industry = industry;
                    payload.other_industry =
                      industry === "other" || industryInfo?.allows_other
                        ? otherIndustry || null
                        : null;
                    if (otherIndustry.trim()) {
                      payload.other_values = {
                        industry: otherIndustry.trim(),
                      };
                    }
                    const otherValuesPayload = buildOtherValues();
                    if (otherValuesPayload) {
                      payload.other_values = {
                        ...(payload.other_values ?? {}),
                        ...otherValuesPayload,
                      };
                    }
                    payload.number_of_employees = numberOfEmployees
                      ? Number(numberOfEmployees)
                      : null;
                    payload.organization_email = organizationEmail || null;
                    payload.city_id = cityId;
                    payload.address_detail = addressDetail;
                    payload.address_name = "آدرس اصلی";
                  }
                  advance(payload, "مرحله ۲-۱ ثبت شد");
                }}
                disabled={advanceLead.isPending || slaOverdue}
              >
                ذخیره و مرحله بعد
              </Button>
            </div>
          </div>
        </SectionCard>
      );
    }

    if (stage === "funnel_2_1") {
      return (
        <SectionCard
          title={<StepTitle title="تکمیل اطلاعات" stage="Funnel 2-1" />}
        >
          <div className="space-y-4">
            {lead.order_size && lead.level === "stone" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                امتیاز این لید در سطح Stone است و امکان ادامه به مرحله بعد
                (تحویل به فروش و ثبت زمان شوروم) وجود ندارد.
              </div>
            )}
              <FormField label="اندازه سفارش *" error={errors.order_size}>
                <Select
                  instanceId="funnel-order-size"
                  placeholder="انتخاب کنید..."
                  options={orderSizeOptions}
                  value={orderSizeOptions.find((o) => o.value === orderSize) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setOrderSize(value);
                    if (value !== "other") setOtherValue("order_size", "");
                    clearError("order_size");
                  }}
                />
                {orderSize === "other" && (
                  <Input
                    className="mt-2"
                    placeholder={`${LEAD_OPTION_TYPE_LABELS.order_size} (سایر)`}
                    value={otherValues.order_size ?? ""}
                    onChange={(e) => setOtherValue("order_size", e.target.value)}
                  />
                )}
              </FormField>
              <FormField label="قصد خرید *">
                <Select
                  instanceId="funnel-purchase-intent-2"
                  placeholder="انتخاب کنید..."
                  options={purchaseIntentOptions}
                  value={
                    purchaseIntentOptions.find(
                      (o) => o.value === purchaseIntent
                    ) ?? null
                  }
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setPurchaseIntent(value);
                    if (value !== "other") {
                      setOtherValue("purchase_intent", "");
                    }
                  }}
                />
                {purchaseIntent === "other" && (
                  <Input
                    className="mt-2"
                    placeholder={`${LEAD_OPTION_TYPE_LABELS.purchase_intent} (سایر)`}
                    value={otherValues.purchase_intent ?? ""}
                    onChange={(e) =>
                      setOtherValue("purchase_intent", e.target.value)
                    }
                  />
                )}
              </FormField>
            <FormField label="دسته درخواست *">
              <Select
                instanceId="funnel-request-category"
                isClearable
                placeholder="انتخاب دسته..."
                options={categoryOptions}
                value={
                  categoryOptions.find((o) => o.value === requestCategoryId) ??
                  null
                }
                onChange={(opt) => setRequestCategoryId(opt?.value ?? null)}
              />
            </FormField>
            <FormField label="عنوان درخواست *" error={errors.request_title}>
              <Input
                value={requestTitle}
                onChange={(e) => {
                  setRequestTitle(e.target.value);
                  clearError("request_title");
                }}
              />
            </FormField>
            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={() => {
                  if (!orderSize) {
                    setErrors((prev) => ({
                      ...prev,
                      order_size: "اندازه سفارش الزامی است",
                    }));
                    return;
                  }
                  if (orderSize === "other" && !otherValues.order_size?.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      order_size: "سایر اندازه سفارش الزامی است",
                    }));
                    return;
                  }
                  if (!requestTitle.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      request_title: "عنوان درخواست الزامی است",
                    }));
                    return;
                  }
                  advance(
                    {
                      order_size: orderSize,
                      purchase_intent: purchaseIntent,
                      request_category_id: requestCategoryId,
                      request_title: requestTitle,
                      other_values: buildOtherValues() ?? undefined,
                    },
                    "مرحله ۲-۲ ثبت شد"
                  );
                }}
                disabled={advanceLead.isPending || slaOverdue}
              >
                ذخیره و مرحله بعد
              </Button>
            </div>
          </div>
        </SectionCard>
      );
    }

    if (stage === "funnel_2_2") {
      return (
        <SectionCard
          title={<StepTitle title="تحویل به فروش" stage="Funnel 2-2" />}
        >
          <div className="space-y-4">
            {connectionFields}
            <FormField label="یادداشت (اختیاری)">
              <Textarea
                rows={3}
                placeholder="یادداشت درباره تحویل به فروش..."
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
              />
            </FormField>
            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={deliverToSales}
                disabled={advanceLead.isPending || slaOverdue}
              >
                تحویل به فروش
              </Button>
            </div>
          </div>
        </SectionCard>
      );
    }

    if (stage === "funnel_3") {
      // sady: گیت اولیه فقط یک بار نمایش داده می‌شود و در سیستم ذخیره می‌شود
      if (!lead.information_gate_completed) {
        return (
          <div className="space-y-4">
            <SectionCard
              title={<StepTitle title="بررسی صحت اطلاعات" stage="Funnel 3" />}
            >
            <div className="space-y-3">
              <FormField label="آیا اطلاعاتی که به دست شما رسیده صحیح است؟ *">
                {/* sady: دکمه‌های بله/خیر کشیده‌تر شدند */}
                <SegmentedControl
                  options={[
                    { value: "yes", label: "بله" },
                    { value: "no", label: "خیر" },
                  ]}
                  value={infoCorrect}
                  onChange={setInfoCorrect}
                  className="[&>button]:min-w-20 [&>button]:px-6"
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
                <Button
                  variant="primary"
                  className="min-w-28 px-6"
                  onClick={handleGateSubmit}
                  disabled={saveInformationGate.isPending}
                >
                  {saveInformationGate.isPending ? "در حال ذخیره..." : "ادامه"}
                </Button>
              </div>
            </div>
            </SectionCard>
          </div>
        );
      }

      const shopComplete =
        lead.shop_data_complete ??
        Boolean(
          customer?.legal_name &&
            customer?.national_id &&
            customer?.economic_code
        );
      const defaultAddress =
        customer?.addresses?.find((a) => a.is_default) ??
        customer?.addresses?.[0];

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFunnel3Tab("items")}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm font-medium transition",
                  funnel3Tab === "items"
                    ? "border-main-600 bg-main-600 text-white"
                    : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                )}
              >
                علاقمندی و استعلام
              </button>
              <button
                type="button"
                onClick={() => setFunnel3Tab("purchase")}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm font-medium transition",
                  funnel3Tab === "purchase"
                    ? "border-main-600 bg-main-600 text-white"
                    : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                )}
              >
                اطلاعات خرید
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-gray-50 px-3 py-1.5 text-xs text-gray-700">
                صحت اطلاعات:{" "}
                {lead.information_discrepancy_status === "confirmed"
                  ? "مغایرت تأیید شد"
                  : lead.information_discrepancy
                    ? "مغایرت ثبت شد"
                    : "تایید شد"}
              </span>
              {lead.lead_code && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  کد پیش‌فاکتور: {lead.lead_code}
                  <CopyButton
                    value={lead.lead_code}
                    label="کپی کد پیش‌فاکتور"
                  />
                </span>
              )}
            </div>
          </div>

          {funnel3Tab === "items" ? (
            <LeadItemsPanel
              leadId={leadId}
              informationDiscrepancy={lead.information_discrepancy ?? false}
              informationDiscrepancyNotes={
                lead.information_discrepancy_notes ?? null
              }
            />
          ) : (
            <SectionCard
              title={<StepTitle title="اطلاعات خرید" stage="Funnel 3" />}
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="حجم خرید *" error={errors.purchase_volume}>
                    <Input
                      type="number"
                      dir="ltr"
                      title="فقط عدد"
                      value={purchaseVolume}
                      onChange={(e) => {
                        setPurchaseVolume(e.target.value.replace(/\D/g, ""));
                        clearError("purchase_volume");
                      }}
                    />
                  </FormField>
                  <FormField
                    label="بودجه کل *(ریال)"
                    error={errors.total_budget}
                  >
                    <PriceInput
                      dir="ltr"
                      value={totalBudget}
                      onValueChange={(value) => {
                        setTotalBudget(value);
                        clearError("total_budget");
                      }}
                    />
                  </FormField>
                </div>
                {/* sady: یادداشت در تب اطلاعات خرید و اجباری؛ در تاریخچه/یادداشت‌ها ثبت می‌شود */}
                <FormField label="یادداشت *" error={errors.items_note}>
                  <Textarea
                    rows={3}
                    placeholder="یادداشت مربوط به اطلاعات خرید..."
                    value={itemsNote}
                    onChange={(e) => {
                      setItemsNote(e.target.value);
                      clearError("items_note");
                    }}
                  />
                </FormField>
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    onClick={async () => {
                      const next: Record<string, string> = {};
                      const volume = Number(purchaseVolume);
                      const budget = Number(totalBudget);
                      const note = itemsNote.trim();
                      if (!purchaseVolume.trim())
                        next.purchase_volume = "حجم خرید الزامی است";
                      else if (!Number.isFinite(volume) || volume < 0)
                        next.purchase_volume =
                          "حجم خرید باید عددی بزرگ‌تر یا مساوی صفر باشد";
                      if (!totalBudget.trim())
                        next.total_budget = "بودجه کل الزامی است";
                      else if (!Number.isFinite(budget) || budget < 0)
                        next.total_budget =
                          "بودجه کل باید عددی بزرگ‌تر یا مساوی صفر باشد";
                      if (!note) next.items_note = "یادداشت الزامی است";
                      setErrors(next);
                      if (Object.keys(next).length > 0) return;
                      await leadService
                        .createNote(leadId, { body: note })
                        .catch(() => undefined);
                      advance(
                        {
                          purchase_volume: Number(purchaseVolume),
                          total_budget: Number(totalBudget),
                        },
                        lead.lead_code
                          ? "تغییرات ذخیره شد"
                          : "کد پیش‌فاکتور صادر شد"
                      );
                    }}
                    disabled={advanceLead.isPending || slaOverdue}
                  >
                    {lead.lead_code
                      ? "ذخیره تغییرات"
                      : "ذخیره و صدور کد پیش‌فاکتور"}
                  </Button>
                </div>
              </div>
            </SectionCard>
          )}

          {lead.lead_code && (
            <SectionCard
              title={<StepTitle title="اطلاعات فروشگاه" stage="Funnel 3" />}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={shopComplete ? "green" : "amber"}>
                    {shopComplete
                      ? "اطلاعات فروشگاه کامل است"
                      : "اطلاعات مشتری ناقص است"}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    تا زمان مصرف کد پیش‌فاکتور، تغییرات این مرحله قابل ذخیره
                    است.
                  </span>
                </div>
                <div className="space-y-1">
                  <InfoRow label="نام حقوقی سازمان" value={customer?.legal_name} />
                  <InfoRow label="شناسه ملی" value={customer?.national_id} />
                  <InfoRow label="کد اقتصادی" value={customer?.economic_code} />
                  <InfoRow label="کد پستی" value={defaultAddress?.postal_code} />
                </div>
                <div className="flex justify-end">
                  <Link
                    href="/shop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
                  >
                    باز کردن فروشگاه
                  </Link>
                </div>
              </div>
            </SectionCard>
          )}

          {funnel3Action}
        </div>
      );
    }

    if (stage === "funnel_4" || stage === "funnel_5") {
      const isOfficial = stage === "funnel_5";
      const shopComplete =
        lead.shop_data_complete ??
        Boolean(
          customer?.legal_name &&
            customer?.national_id &&
            customer?.economic_code
        );
      const defaultAddress =
        customer?.addresses?.find((a) => a.is_default) ??
        customer?.addresses?.[0];
      return (
        <SectionCard
          title={
            <StepTitle
              title={isOfficial ? "پیش‌فاکتور رسمی" : "پیش‌فاکتور"}
              stage={isOfficial ? "Funnel 5" : "Funnel 4"}
            />
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={shopComplete ? "green" : "amber"}>
                {shopComplete
                  ? "اطلاعات فروشگاه کامل است"
                  : "اطلاعات مشتری ناقص است"}
              </Badge>
              {/* sady: کد پیش‌فاکتور فقط در Funnel 4؛ در Funnel 5 کد سفارش (شناسه فاکتور) */}
              {!isOfficial && lead.lead_code && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  کد پیش‌فاکتور: {lead.lead_code}
                  <CopyButton
                    value={lead.lead_code}
                    label="کپی کد پیش‌فاکتور"
                  />
                </span>
              )}
              {isOfficial && lead.invoice_id != null && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  کد سفارش: <span dir="ltr">{lead.invoice_id}</span>
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600">
              {isOfficial
                ? "پیش‌فاکتور رسمی صادر شده است؛ مانده پرداخت تا تسویه ادامه دارد."
                : "پیش‌فاکتور این لید صادر شده است؛ تا تایید مالی و تبدیل به پیش‌فاکتور رسمی در این مرحله می‌ماند."}
            </p>
            <div className="space-y-1">
              <InfoRow label="نام حقوقی سازمان" value={customer?.legal_name} />
              <InfoRow label="شناسه ملی" value={customer?.national_id} />
              <InfoRow label="کد اقتصادی" value={customer?.economic_code} />
              <InfoRow label="کد پستی" value={defaultAddress?.postal_code} />
            </div>
            <div className="flex justify-end">
              <Link
                href={
                  isOfficial
                    ? "/dashboard/invoices"
                    : "/dashboard/pre-invoices"
                }
                className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-main-700"
              >
                {isOfficial ? "مشاهده فاکتورها" : "مشاهده پیش‌فاکتورها"}
              </Link>
            </div>
          </div>
        </SectionCard>
      );
    }

    return null;
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تکمیل اطلاعات لید"
        description={lead.organization_name ?? undefined}
      />

      <DiscrepancyReviewCard lead={lead} />

      <LeadInfoSection
        lead={lead}
        showScore={FUNNEL_BADGE_STAGES.includes(stage)}
      />

      {slaOverdue && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          مهلت SLA این مرحله تمام شده است و لید به استخر سرد منتقل می‌شود.
        </div>
      )}

      {!isTerminal && stage !== "lead" && (
        <ol className="flex flex-wrap items-center gap-2">
          {FLOW.map((flowStage, i) => {
            const active = flowStage === stage;
            const done = currentIndex > i;
            return (
              <li key={flowStage} className="flex items-center gap-2">
                <span
                  dir="ltr"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium",
                    active
                      ? "bg-main-600 text-white"
                      : done
                        ? "bg-main-100 text-main-700"
                        : "bg-gray-100 text-gray-500"
                  )}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {FLOW_STAGE_LABELS[flowStage] ?? flowStage}
                </span>
                {i < FLOW.length - 1 && (
                  <span className="h-px w-3 bg-gray-300" />
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {renderStage()}
          {mode === "marketing" &&
            ["funnel_1_1", "funnel_2_1", "funnel_2_2"].includes(stage) &&
            marketingColdAction}
        </div>
        <LeadNotesFeed leadId={leadId} />
      </div>
    </div>
  );
}
