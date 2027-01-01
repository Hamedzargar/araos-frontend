"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import { useLeadOptionChoices } from "@/features/lead-options/hooks/use-lead-options";
import { useCities, useCustomer, useStates } from "@/features/customers/hooks/use-customers";
import { NegotiatorSelect } from "@/features/sales-meetings/components/negotiator-select";
import {
  canAny,
  canRequestCustomerLead,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { FIELD_LIMITS, getApiErrorMessage, onlyDigits, sanitizeEmail } from "@/lib/utils";
import { useLeadCategories, useLeadMutations, useUnitsWithNegotiator } from "../hooks/use-leads";
import { hasUnresolvedDiscrepancy } from "../lib/discrepancy";
import type { Lead } from "../types";

const PHONE_TYPE_OPTIONS = [
  { value: "phone", label: "همراه" },
  { value: "fixed", label: "ثابت" },
] as const;

interface ExtraPhone {
  type: "phone" | "fixed";
  number: string;
  extension: string;
}

type Mode = "assign" | "assign_crm" | "assign_marketing" | "correct" | "correct_crm" | "death";

/**
 * sady: مودال تعیین تکلیف لید سرد — ارجاع به کارشناس (فروش/CRM/مارکتینگ)،
 * اصلاح لید سرد مارکتینگ (ساخت لید جدید در صف ارزیابی) یا ارسال به استخر خاموش
 */
export function ColdLeadActionModal({
  lead,
  open,
  onClose,
}: {
  lead: Lead | null;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const {
    sendToDeathPool,
    assignColdLeadToSales,
    assignColdLeadToCrm,
    assignColdLeadToMarketing,
    correctColdLead,
    correctCrmColdLead,
  } = useLeadMutations();

  const { data: crmAdminsData, isLoading: crmAdminsLoading } = useAdminPicker({
    crm_role: "specialist",
    per_page: 100,
  });
  const { data: marketingAdminsData, isLoading: marketingAdminsLoading } =
    useAdminPicker({
      lead_permission: "prospector",
      per_page: 100,
    });
  const { data: sourcesData } = useInputSources({ per_page: 100 });
  const { data: categories } = useLeadCategories();
  const { data: permissions } = usePermissions();
  const canRequestCustomerLeadAccess = canRequestCustomerLead(permissions);
  const canManageDeathPool = canAny(permissions, [
    "marketing.leads.death-pool.manage",
  ]);

  const { data: customer } = useCustomer(lead?.customer_id ?? 0);
  const { data: states } = useStates();
  const { data: unitNegotiators } = useUnitsWithNegotiator(
    lead?.customer_id ?? 0,
    open && lead?.cold_pool_source === "crm" && canRequestCustomerLeadAccess
  );

  const unitOptions = useLeadOptionChoices("organizational_unit");
  const positionOptions = useLeadOptionChoices("organizational_position");
  const leadTypeOptions = useLeadOptionChoices("lead_type");
  const interactionTypeOptions = useLeadOptionChoices("interaction_type");
  const industryOptions = useLeadOptionChoices("industry");
  const orderSizeOptions = useLeadOptionChoices("order_size");
  const purchaseIntentOptions = useLeadOptionChoices("purchase_intent");

  const [mode, setMode] = useState<Mode>("death");
  const [assigneeId, setAssigneeId] = useState<number | null>(null);
  const [crmSpecialistId, setCrmSpecialistId] = useState<number | null>(null);
  const [marketingSpecialistId, setMarketingSpecialistId] = useState<number | null>(null);

  // sady: فیلدهای فرم اصلاح لید (فقط Funnel 1-1 و 2-1)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneType, setPhoneType] = useState<"phone" | "fixed">("phone");
  const [phoneExtension, setPhoneExtension] = useState("");
  const [extraPhones, setExtraPhones] = useState<ExtraPhone[]>([]);
  const [contactEmail, setContactEmail] = useState("");
  const [tradeName, setTradeName] = useState("");
  const [unit, setUnit] = useState("");
  const [position, setPosition] = useState("");
  const [leadType, setLeadType] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [sourceId, setSourceId] = useState<number | null>(null);
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [otherChannelName, setOtherChannelName] = useState("");
  const [otherValues, setOtherValues] = useState<Record<string, string>>({});
  const [industry, setIndustry] = useState("");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [numberOfEmployees, setNumberOfEmployees] = useState("");
  const [organizationEmail, setOrganizationEmail] = useState("");
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [addressDetail, setAddressDetail] = useState("");
  const [addressName, setAddressName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [orderSize, setOrderSize] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState("");
  const [requestCategoryId, setRequestCategoryId] = useState<number | null>(null);
  const [requestTitle, setRequestTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [customerHydrated, setCustomerHydrated] = useState(false);

  const { data: cities } = useCities(stateId ?? undefined);

  useEffect(() => {
    if (!open || !lead) return;
    const source = lead.cold_pool_source;
    const confirmed = Boolean(
      lead.information_discrepancy &&
        lead.information_discrepancy_status === "confirmed"
    );
    const isCrmOriginLead = Boolean(
      lead.is_crm_origin || lead.crm_specialist_id || lead.crm_referred_at
    );
    const unresolved = hasUnresolvedDiscrepancy(lead);
    const canCorrectMarketing =
      source !== "sales" && source !== "crm" && !unresolved;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(
      confirmed && canManageDeathPool && !isCrmOriginLead && canCorrectMarketing
        ? "correct"
        : source === "sales"
          ? "assign"
          : source === "crm"
            ? "assign_crm"
            : "assign_marketing"
    );
    setAssigneeId(null);
    setCrmSpecialistId(lead.crm_specialist_id ?? null);
    setMarketingSpecialistId(null);
    setCustomerHydrated(false);

    setFullName(lead.full_name ?? "");
    setPhone(lead.phone ?? "");
    setPhoneType((lead.phone_type as "phone" | "fixed") ?? "phone");
    setPhoneExtension(lead.phone_extension ?? "");
    setExtraPhones(
      (lead.phones ?? [])
        .filter((p) => !p.is_default)
        .map((p) => ({
          type: p.type,
          number: p.number,
          extension: p.extension ?? "",
        }))
    );
    setContactEmail(sanitizeEmail(lead.email));
    setTradeName(lead.organization_name ?? "");
    setUnit(lead.organizational_unit ?? "");
    setPosition(lead.organizational_position ?? "");
    setLeadType(lead.lead_type ?? "");
    setInteractionType(lead.interaction_type ?? "");
    setSourceId(lead.input_source?.id ?? null);
    setReferrerName(lead.referrer_name ?? "");
    setReferrerPhone(lead.referrer_phone ?? "");
    setOtherChannelName(lead.other_channel_name ?? "");
    setOtherValues(lead.other_values ?? {});
    setIndustry(lead.industry ?? "");
    setOtherIndustry("");
    setNumberOfEmployees("");
    setOrganizationEmail("");
    setStateId(null);
    setCityId(null);
    setAddressDetail("");
    setAddressName("");
    setPostalCode("");
    setOrderSize(lead.order_size ?? "");
    setPurchaseIntent(lead.purchase_intent ?? "");
    setRequestCategoryId(lead.request_category?.id ?? null);
    setRequestTitle(lead.request_title ?? "");
    setNotes("");
  }, [open, lead, canManageDeathPool]);

  useEffect(() => {
    if (!open || !lead || lead.cold_pool_source !== "crm" || !unitNegotiators) return;
    const binding = unitNegotiators.find(
      (item) => item.organization_unit === lead.organizational_unit
    );
    if (binding) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAssigneeId(binding.admin.id);
    }
  }, [open, lead, unitNegotiators]);

  useEffect(() => {
    if (!open || !lead || !customer || customerHydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCustomerHydrated(true);
    const defaultAddress =
      customer.addresses?.find((a) => a.is_default) ?? customer.addresses?.[0];

    if (customer.trade_name || customer.legal_name) {
      setTradeName(customer.trade_name ?? customer.legal_name ?? "");
    }
    setIndustry(customer.industry ?? "");
    setOtherIndustry(customer.other_industry ?? "");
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
      setAddressName(defaultAddress.address_name ?? "");
      setPostalCode(defaultAddress.postal_code ?? "");
    }
  }, [open, lead, customer, customerHydrated]);

  if (!lead) return null;

  const isSalesColdLead = lead.cold_pool_source === "sales";
  const isCrmColdLead = lead.cold_pool_source === "crm";
  const isCrmOriginLead = Boolean(
    lead.is_crm_origin || lead.crm_specialist_id || lead.crm_referred_at
  );
  const hasConfirmedDiscrepancy = Boolean(
    lead.information_discrepancy &&
      lead.information_discrepancy_status === "confirmed"
  );
  const hasUnresolved = hasUnresolvedDiscrepancy(lead);
  // sady: سرپرست تیم مارکتینگ روی کولد غیر CRM دارای مغایرت تأییدشده دو اقدام «اصلاح لید» و «ارسال به استخر خاموش» دارد
  const isSupervisorDiscrepancy =
    hasConfirmedDiscrepancy &&
    canManageDeathPool &&
    !isCrmOriginLead &&
    !hasUnresolved;

  const sourceOptions = (sourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));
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
  const selectedSource = (sourcesData?.data ?? []).find(
    (s) => s.id === sourceId
  );
  const crmSpecialistOptions = (crmAdminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));
  const marketingSpecialistOptions = (marketingAdminsData?.data ?? []).map(
    (admin) => ({
      value: admin.id,
      label: adminPickerLabel(admin),
    })
  );

  const setOtherValue = (key: string, value: string) =>
    setOtherValues((prev) => ({ ...prev, [key]: value }));

  const submitDeath = () => {
    sendToDeathPool.mutate(lead.id, {
      onSuccess: () => {
        toast.success("لید به استخر خاموش منتقل شد");
        onClose();
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, "خطا در انتقال به استخر خاموش")),
    });
  };

  const submitAssignToSales = () => {
    if (!assigneeId) {
      toast.error("کارشناس فروش مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToSales.mutate(
      { id: lead.id, assignedAdminId: assigneeId },
      {
        onSuccess: () => {
          toast.success("لید به کارشناس فروش ارجاع شد و به Funnel 3 بازگشت");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ارجاع به کارشناس فروش")),
      }
    );
  };

  const submitAssignToCrm = () => {
    if (!crmSpecialistId) {
      toast.error("کارشناس CRM مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToCrm.mutate(
      { id: lead.id, assignedAdminId: crmSpecialistId },
      {
        onSuccess: () => {
          toast.success("لید به کارشناس CRM ارجاع شد و به مرحله قبلی بازگشت");
          onClose();
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در ارجاع به کارشناس CRM")),
      }
    );
  };

  const submitAssignToMarketing = () => {
    if (!marketingSpecialistId) {
      toast.error("کارشناس مارکتینگ مقصد را انتخاب کنید");
      return;
    }
    assignColdLeadToMarketing.mutate(
      { id: lead.id, assignedAdminId: marketingSpecialistId },
      {
        onSuccess: () => {
          toast.success(
            "لید به کارشناس مارکتینگ ارجاع شد و به مرحله قبلی بازگشت"
          );
          onClose();
        },
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, "خطا در ارجاع به کارشناس مارکتینگ")
          ),
      }
    );
  };

  const submitCorrect = () => {
    if (!tradeName.trim()) {
      toast.error("نام تجاری / سازمان الزامی است");
      return;
    }
    if (!unit) {
      toast.error("واحد سازمانی الزامی است");
      return;
    }
    if (!fullName.trim()) {
      toast.error("نام و نام خانوادگی رابط الزامی است");
      return;
    }
    if (!leadType) {
      toast.error("نوع لید الزامی است");
      return;
    }
    if (!interactionType) {
      toast.error("نوع تعامل الزامی است");
      return;
    }
    if (!sourceId) {
      toast.error("کانال ورودی الزامی است");
      return;
    }
    if (selectedSource?.requires_referrer) {
      if (!referrerName.trim() || !referrerPhone.trim()) {
        toast.error("نام و تلفن معرف برای این کانال الزامی است");
        return;
      }
    }
    if (selectedSource?.requires_other_name && !otherChannelName.trim()) {
      toast.error("نام سایر کانال برای این کانال الزامی است");
      return;
    }
    if (!notes.trim()) {
      toast.error("نظر / یادداشت الزامی است");
      return;
    }
    if (extraPhones.some((p) => !p.number.trim())) {
      toast.error("شماره‌های تماس اضافی را کامل کنید");
      return;
    }
    const cleanedOther = Object.fromEntries(
      Object.entries(otherValues).filter(([, v]) => v?.trim())
    );

    correctColdLead.mutate(
      {
        id: lead.id,
        payload: {
          trade_name: tradeName.trim(),
          organizational_unit: unit,
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          phone_type: phoneType,
          phone_extension:
            phoneType === "fixed" ? phoneExtension.trim() || null : null,
          phones: extraPhones.map((p) => ({
            type: p.type,
            number: p.number.trim(),
            extension: p.type === "fixed" ? p.extension.trim() || null : null,
          })),
          contact_email: contactEmail.trim() || null,
          organizational_position: position || null,
          lead_type: leadType,
          interaction_type: interactionType,
          input_source_id: sourceId,
          referrer_name: referrerName.trim() || null,
          referrer_phone: referrerPhone.trim() || null,
          other_channel_name: otherChannelName.trim() || null,
          other_values: Object.keys(cleanedOther).length ? cleanedOther : null,
          industry: industry || null,
          other_industry: industry === "other" ? otherIndustry.trim() || null : null,
          number_of_employees: numberOfEmployees.trim()
            ? Number(numberOfEmployees)
            : null,
          organization_email: organizationEmail.trim() || null,
          city_id: cityId,
          address_detail: addressDetail.trim() || null,
          address_name: addressName.trim() || null,
          postal_code: postalCode.trim() || null,
          order_size: orderSize || null,
          purchase_intent: purchaseIntent || null,
          request_category_id: requestCategoryId,
          request_title: requestTitle.trim() || null,
          notes: notes.trim(),
        },
      },
      {
        onSuccess: (newLead) => {
          toast.success("لید اصلاح شد و لید جدید در صف ارزیابی ساخته شد");
          onClose();
          router.push(`/dashboard/marketing/leads/${newLead.id}`);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در اصلاح لید")),
      }
    );
  };

  const submitCorrectCrm = () => {
    if (!crmSpecialistId) {
      toast.error("کارشناس CRM مقصد را انتخاب کنید");
      return;
    }
    if (!assigneeId) {
      toast.error("کارشناس فروش مقصد را انتخاب کنید");
      return;
    }
    if (!notes.trim()) {
      toast.error("نظر / یادداشت الزامی است");
      return;
    }

    correctCrmColdLead.mutate(
      {
        id: lead.id,
        payload: {
          order_size: orderSize || null,
          purchase_intent: purchaseIntent || null,
          request_category_id: requestCategoryId,
          request_title: requestTitle.trim() || null,
          crm_specialist_id: crmSpecialistId,
          negotiator_id: assigneeId,
          notes: notes.trim(),
        },
      },
      {
        onSuccess: (newLead) => {
          toast.success("لید CRM اصلاح شد و لید جدید در صف ارزیابی ساخته شد");
          onClose();
          router.push(`/dashboard/marketing/input-requests/${newLead.id}`);
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, "خطا در اصلاح لید CRM")),
      }
    );
  };

  const otherInput = (key: string, label: string) => (
    <FormField label={label}>
      <Input
        value={otherValues[key] ?? ""}
        onChange={(e) => setOtherValue(key, e.target.value)}
      />
    </FormField>
  );

  const correctForm = (
    <div className="space-y-5">
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
        اطلاعات Funnel 1 و 2 را اصلاح کنید. با ثبت، یک مشتری و لید جدید در صف
        ارزیابی ساخته می‌شود و لید فعلی به استخر خاموش منتقل می‌شود. فیلدهای
        ستاره‌دار الزامی هستند و بقیه بعد از ارزیابی در Funnel 1 و 2 قابل تکمیل
        هستند.
      </p>

      <div className="space-y-3 rounded-lg border border-gray-200 p-3">
        <p className="text-xs font-semibold text-gray-700">اطلاعات سازمان</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="نام تجاری / سازمان *">
            <Input value={tradeName} onChange={(e) => setTradeName(e.target.value)} />
          </FormField>
          <FormField label="واحد سازمانی *">
            <Select
              instanceId={`correct-unit-${lead.id}`}
              isClearable
              options={unitOptions}
              value={unitOptions.find((o) => o.value === unit) ?? null}
              onChange={(opt) => setUnit(String(opt?.value ?? ""))}
            />
            {unit === "other" && otherInput("organizational_unit", "سایر واحد سازمانی")}
          </FormField>
          <FormField label="صنعت">
            <Select
              instanceId={`correct-industry-${lead.id}`}
              isClearable
              options={industryOptions}
              value={industryOptions.find((o) => o.value === industry) ?? null}
              onChange={(opt) => setIndustry(String(opt?.value ?? ""))}
            />
          </FormField>
          {industry === "other" && (
            <FormField label="سایر صنعت">
              <Input
                value={otherIndustry}
                onChange={(e) => setOtherIndustry(e.target.value)}
              />
            </FormField>
          )}
          <FormField label="تعداد کارکنان">
            <Input
              dir="ltr"
              inputMode="numeric"
              value={numberOfEmployees}
              onChange={(e) =>
                setNumberOfEmployees(onlyDigits(e.target.value, 10))
              }
            />
          </FormField>
          <FormField label="ایمیل سازمانی">
            <Input
              dir="ltr"
              value={organizationEmail}
              onChange={(e) => setOrganizationEmail(e.target.value)}
            />
          </FormField>
          <FormField label="استان">
            <Select
              instanceId={`correct-state-${lead.id}`}
              isClearable
              placeholder="انتخاب استان..."
              options={stateOptions}
              value={stateOptions.find((o) => o.value === stateId) ?? null}
              onChange={(opt) => {
                setStateId(opt?.value ?? null);
                setCityId(null);
              }}
            />
          </FormField>
          <FormField label="شهر">
            <Select
              instanceId={`correct-city-${lead.id}`}
              isClearable
              placeholder={stateId ? "انتخاب شهر..." : "ابتدا استان را انتخاب کنید"}
              options={cityOptions}
              value={cityOptions.find((o) => o.value === cityId) ?? null}
              onChange={(opt) => setCityId(opt?.value ?? null)}
            />
          </FormField>
          <FormField label="نام آدرس">
            <Input
              value={addressName}
              onChange={(e) => setAddressName(e.target.value)}
            />
          </FormField>
          <FormField label="کدپستی">
            <Input
              dir="ltr"
              inputMode="numeric"
              value={postalCode}
              onChange={(e) => setPostalCode(onlyDigits(e.target.value, FIELD_LIMITS.postalCode))}
            />
          </FormField>
          <FormField label="آدرس" className="sm:col-span-2">
            <Textarea
              rows={2}
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
            />
          </FormField>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-3">
        <p className="text-xs font-semibold text-gray-700">اطلاعات رابط</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="نام و نام خانوادگی رابط *">
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </FormField>
          <FormField label="سمت سازمانی">
            <Select
              instanceId={`correct-position-${lead.id}`}
              isClearable
              options={positionOptions}
              value={positionOptions.find((o) => o.value === position) ?? null}
              onChange={(opt) => setPosition(String(opt?.value ?? ""))}
            />
            {position === "other" && otherInput("organizational_position", "سایر سمت سازمانی")}
          </FormField>
          <FormField label="ایمیل رابط">
            <Input
              dir="ltr"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </FormField>
        </div>

        <div className="space-y-2 rounded-lg border border-gray-100 p-3">
          <p className="text-xs font-medium text-gray-700">شماره تماس رابط</p>
          <SegmentedControl
            options={PHONE_TYPE_OPTIONS}
            value={phoneType}
            onChange={(value) => {
              setPhoneType(value);
              if (value !== "fixed") setPhoneExtension("");
            }}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label={phoneType === "fixed" ? "شماره ثابت" : "شماره همراه"}>
              <Input
                dir="ltr"
                inputMode="numeric"
                maxLength={FIELD_LIMITS.landline}
                value={phone}
                onChange={(e) =>
                  setPhone(onlyDigits(e.target.value, FIELD_LIMITS.landline))
                }
              />
            </FormField>
            {phoneType === "fixed" && (
              <FormField label="داخلی">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.extension}
                  value={phoneExtension}
                  onChange={(e) =>
                    setPhoneExtension(onlyDigits(e.target.value, FIELD_LIMITS.extension))
                  }
                />
              </FormField>
            )}
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">شماره‌های تماس اضافی</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setExtraPhones((rows) => [
                    ...rows,
                    { type: "phone", number: "", extension: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                افزودن شماره
              </Button>
            </div>
            {extraPhones.map((row, index) => (
              <div
                key={index}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-end"
              >
                <SegmentedControl
                  options={PHONE_TYPE_OPTIONS}
                  value={row.type}
                  onChange={(value) =>
                    setExtraPhones((rows) =>
                      rows.map((r, i) =>
                        i === index
                          ? {
                              ...r,
                              type: value,
                              extension: value === "fixed" ? r.extension : "",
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
                    row.type === "fixed" ? FIELD_LIMITS.landline : FIELD_LIMITS.mobile
                  }
                  placeholder={row.type === "fixed" ? "شماره ثابت" : "شماره همراه"}
                  value={row.number}
                  onChange={(e) => {
                    const maxLength =
                      row.type === "fixed" ? FIELD_LIMITS.landline : FIELD_LIMITS.mobile;
                    setExtraPhones((rows) =>
                      rows.map((r, i) =>
                        i === index
                          ? { ...r, number: onlyDigits(e.target.value, maxLength) }
                          : r
                      )
                    );
                  }}
                />
                {row.type === "fixed" && (
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.extension}
                    placeholder="داخلی"
                    value={row.extension}
                    onChange={(e) =>
                      setExtraPhones((rows) =>
                        rows.map((r, i) =>
                          i === index
                            ? {
                                ...r,
                                extension: onlyDigits(e.target.value, FIELD_LIMITS.extension),
                              }
                            : r
                        )
                      )
                    }
                  />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setExtraPhones((rows) => rows.filter((_, i) => i !== index))
                  }
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-gray-200 p-3">
        <p className="text-xs font-semibold text-gray-700">اطلاعات لید و Funnel 2</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="نوع لید *">
            <Select
              instanceId={`correct-lead-type-${lead.id}`}
              options={leadTypeOptions}
              value={leadTypeOptions.find((o) => o.value === leadType) ?? null}
              onChange={(opt) => setLeadType(String(opt?.value ?? ""))}
            />
            {leadType === "other" && otherInput("lead_type", "سایر نوع لید")}
          </FormField>
          <FormField label="نوع تعامل *">
            <Select
              instanceId={`correct-interaction-${lead.id}`}
              options={interactionTypeOptions}
              value={
                interactionTypeOptions.find((o) => o.value === interactionType) ?? null
              }
              onChange={(opt) => setInteractionType(String(opt?.value ?? ""))}
            />
            {interactionType === "other" && otherInput("interaction_type", "سایر نوع تعامل")}
          </FormField>
          <FormField label="کانال ورودی *">
            <Select
              instanceId={`correct-source-${lead.id}`}
              options={sourceOptions}
              value={sourceOptions.find((o) => o.value === sourceId) ?? null}
              onChange={(opt) => setSourceId(opt ? Number(opt.value) : null)}
            />
          </FormField>
          <FormField label="اندازه سفارش">
            <Select
              instanceId={`correct-order-size-${lead.id}`}
              isClearable
              options={orderSizeOptions}
              value={orderSizeOptions.find((o) => o.value === orderSize) ?? null}
              onChange={(opt) => setOrderSize(String(opt?.value ?? ""))}
            />
          </FormField>
          <FormField label="قصد خرید">
            <Select
              instanceId={`correct-purchase-intent-${lead.id}`}
              isClearable
              options={purchaseIntentOptions}
              value={
                purchaseIntentOptions.find((o) => o.value === purchaseIntent) ?? null
              }
              onChange={(opt) => setPurchaseIntent(String(opt?.value ?? ""))}
            />
          </FormField>
          <FormField label="دسته‌بندی درخواست">
            <Select
              instanceId={`correct-category-${lead.id}`}
              isClearable
              options={categoryOptions}
              value={categoryOptions.find((o) => o.value === requestCategoryId) ?? null}
              onChange={(opt) =>
                setRequestCategoryId(opt ? Number(opt.value) : null)
              }
            />
          </FormField>
          <FormField label="عنوان درخواست">
            <Input
              value={requestTitle}
              onChange={(e) => setRequestTitle(e.target.value)}
            />
          </FormField>
          <FormField label="نام معرف">
            <Input value={referrerName} onChange={(e) => setReferrerName(e.target.value)} />
          </FormField>
          <FormField label="شماره همراه معرف">
            <Input
              dir="ltr"
              inputMode="numeric"
              maxLength={FIELD_LIMITS.mobile}
              value={referrerPhone}
              onChange={(e) =>
                setReferrerPhone(onlyDigits(e.target.value, FIELD_LIMITS.mobile))
              }
            />
          </FormField>
          <FormField label="نام سایر کانال">
            <Input
              value={otherChannelName}
              onChange={(e) => setOtherChannelName(e.target.value)}
            />
          </FormField>
        </div>
      </div>

      <FormField label="نظر / یادداشت *">
        <Textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="توضیح دهید چه چیزی در اطلاعات لید اصلاح شد..."
        />
      </FormField>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Button variant="ghost" onClick={onClose}>
          انصراف
        </Button>
        <Button
          variant="primary"
          onClick={submitCorrect}
          disabled={correctColdLead.isPending}
        >
          {correctColdLead.isPending ? "در حال ثبت..." : "ثبت اصلاح و ساخت لید جدید"}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تعیین تکلیف لید سرد"
      description={lead.organization_name ?? lead.full_name ?? undefined}
      size="xl"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        <div className={`grid gap-2 ${isSupervisorDiscrepancy ? "grid-cols-2" : isCrmColdLead || (!isSalesColdLead && !isCrmColdLead) ? "grid-cols-3" : "grid-cols-2"}`}>
          {isSalesColdLead && !isSupervisorDiscrepancy && (
            <button
              type="button"
              onClick={() => setMode("assign")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              ارجاع به کارشناس فروش دیگر
            </button>
          )}
          {isCrmColdLead && !isSupervisorDiscrepancy && (
            <button
              type="button"
              onClick={() => setMode("assign_crm")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign_crm"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              اتصال به کارشناس CRM
            </button>
          )}
          {!isSalesColdLead && !isCrmColdLead && !isSupervisorDiscrepancy && (
            <button
              type="button"
              onClick={() => setMode("assign_marketing")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "assign_marketing"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              ارجاع به کارشناس مارکتینگ
            </button>
          )}
          {!isSalesColdLead &&
            !isCrmColdLead &&
            !isCrmOriginLead &&
            !hasUnresolved && (
            <button
              type="button"
              onClick={() => setMode("correct")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "correct"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              اصلاح لید
            </button>
          )}
          {isCrmColdLead && !hasUnresolved && (
            <button
              type="button"
              onClick={() => setMode("correct_crm")}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                mode === "correct_crm"
                  ? "border-main-600 bg-main-50 text-main-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              اصلاح لید
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode("death")}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              mode === "death"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            ارسال به استخر خاموش
          </button>
        </div>

        {mode === "assign" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد از Funnel 3 آمده است؛ کارشناس فروش مقصد را انتخاب کنید.
              اطلاعات لید تغییر نمی‌کند و لید به Funnel 3 بازمی‌گردد.
            </p>
            <FormField label="کارشناس فروش مقصد *">
              <NegotiatorSelect
                value={assigneeId}
                onChange={setAssigneeId}
                instanceId={`cold-lead-assignee-${lead.id}`}
                placeholder="انتخاب کارشناس فروش..."
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToSales}
                disabled={!assigneeId || assignColdLeadToSales.isPending}
              >
                {assignColdLeadToSales.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس فروش"}
              </Button>
            </div>
          </>
        ) : mode === "assign_crm" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد از کانال CRM آمده است؛ کارشناس CRM مقصد را انتخاب کنید.
              لید به همان مرحله قبل از سرد شدن بازمی‌گردد.
            </p>
            <FormField label="کارشناس CRM مقصد *">
              <Select
                instanceId={`cold-lead-crm-assignee-${lead.id}`}
                options={crmSpecialistOptions}
                value={
                  crmSpecialistOptions.find(
                    (option) => option.value === crmSpecialistId
                  ) ?? null
                }
                onChange={(option) =>
                  setCrmSpecialistId(option ? Number(option.value) : null)
                }
                placeholder={
                  crmAdminsLoading
                    ? "در حال بارگذاری..."
                    : "انتخاب کارشناس CRM..."
                }
                isDisabled={crmAdminsLoading}
                noOptionsMessage="کارشناس CRM یافت نشد"
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToCrm}
                disabled={!crmSpecialistId || assignColdLeadToCrm.isPending}
              >
                {assignColdLeadToCrm.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس CRM"}
              </Button>
            </div>
          </>
        ) : mode === "assign_marketing" ? (
          <>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              این لید سرد مارکتینگ است؛ کارشناس مارکتینگ مقصد را انتخاب کنید.
              اطلاعات لید تغییر نمی‌کند و لید به همان مرحله قبل از سرد شدن
              بازمی‌گردد.
            </p>
            <FormField label="کارشناس مارکتینگ مقصد *">
              <Select
                instanceId={`cold-lead-marketing-assignee-${lead.id}`}
                options={marketingSpecialistOptions}
                value={
                  marketingSpecialistOptions.find(
                    (option) => option.value === marketingSpecialistId
                  ) ?? null
                }
                onChange={(option) =>
                  setMarketingSpecialistId(option ? Number(option.value) : null)
                }
                placeholder={
                  marketingAdminsLoading
                    ? "در حال بارگذاری..."
                    : "انتخاب کارشناس مارکتینگ..."
                }
                isDisabled={marketingAdminsLoading}
                noOptionsMessage="کارشناس مارکتینگ یافت نشد"
              />
            </FormField>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitAssignToMarketing}
                disabled={
                  !marketingSpecialistId || assignColdLeadToMarketing.isPending
                }
              >
                {assignColdLeadToMarketing.isPending
                  ? "در حال ارجاع..."
                  : "ارجاع به کارشناس مارکتینگ"}
              </Button>
            </div>
          </>
        ) : mode === "correct_crm" ? (
          <div className="space-y-5">
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              اصلاح لید سرد CRM: فقط اطلاعات Funnel 2، کارشناس فروش و کارشناس CRM
              قابل تغییر است. با ثبت، لید جدید برای همین مشتری در صف ارزیابی ساخته
              می‌شود و لید فعلی به استخر خاموش دائمی منتقل می‌شود.
            </p>

            <div className="space-y-3 rounded-lg border border-gray-200 p-3">
              <p className="text-xs font-semibold text-gray-700">اطلاعات Funnel 2</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="اندازه سفارش">
                  <Select
                    instanceId={`crm-correct-order-size-${lead.id}`}
                    isClearable
                    options={orderSizeOptions}
                    value={orderSizeOptions.find((o) => o.value === orderSize) ?? null}
                    onChange={(opt) => setOrderSize(String(opt?.value ?? ""))}
                  />
                </FormField>
                <FormField label="قصد خرید">
                  <Select
                    instanceId={`crm-correct-purchase-intent-${lead.id}`}
                    isClearable
                    options={purchaseIntentOptions}
                    value={
                      purchaseIntentOptions.find((o) => o.value === purchaseIntent) ??
                      null
                    }
                    onChange={(opt) => setPurchaseIntent(String(opt?.value ?? ""))}
                  />
                </FormField>
                <FormField label="دسته‌بندی درخواست">
                  <Select
                    instanceId={`crm-correct-category-${lead.id}`}
                    isClearable
                    options={categoryOptions}
                    value={
                      categoryOptions.find((o) => o.value === requestCategoryId) ?? null
                    }
                    onChange={(opt) =>
                      setRequestCategoryId(opt ? Number(opt.value) : null)
                    }
                  />
                </FormField>
                <FormField label="عنوان درخواست">
                  <Input
                    value={requestTitle}
                    onChange={(e) => setRequestTitle(e.target.value)}
                  />
                </FormField>
              </div>
            </div>

            <div className="space-y-3 rounded-lg border border-gray-200 p-3">
              <p className="text-xs font-semibold text-gray-700">
                کارشناس فروش و کارشناس CRM
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="کارشناس CRM مقصد *">
                  <Select
                    instanceId={`crm-correct-specialist-${lead.id}`}
                    options={crmSpecialistOptions}
                    value={
                      crmSpecialistOptions.find(
                        (option) => option.value === crmSpecialistId
                      ) ?? null
                    }
                    onChange={(option) =>
                      setCrmSpecialistId(option ? Number(option.value) : null)
                    }
                    placeholder={
                      crmAdminsLoading
                        ? "در حال بارگذاری..."
                        : "انتخاب کارشناس CRM..."
                    }
                    isDisabled={crmAdminsLoading}
                    noOptionsMessage="کارشناس CRM یافت نشد"
                  />
                </FormField>
                <FormField label="کارشناس فروش مقصد *">
                  <NegotiatorSelect
                    value={assigneeId}
                    onChange={setAssigneeId}
                    instanceId={`crm-correct-negotiator-${lead.id}`}
                    placeholder="انتخاب کارشناس فروش..."
                  />
                </FormField>
              </div>
            </div>

            <FormField label="نظر / یادداشت *">
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توضیح دهید چه چیزی اصلاح شد..."
              />
            </FormField>

            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submitCorrectCrm}
                disabled={correctCrmColdLead.isPending}
              >
                {correctCrmColdLead.isPending
                  ? "در حال ثبت..."
                  : "ثبت اصلاح و ساخت لید جدید"}
              </Button>
            </div>
          </div>
        ) : mode === "correct" ? (
          correctForm
        ) : (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              آیا مطمئن هستید که این لید به استخر خاموش منتقل شود؟
            </p>
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={onClose}>
                انصراف
              </Button>
              <Button
                variant="danger"
                onClick={submitDeath}
                disabled={sendToDeathPool.isPending}
              >
                {sendToDeathPool.isPending
                  ? "در حال انتقال..."
                  : "ارسال به استخر خاموش"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
