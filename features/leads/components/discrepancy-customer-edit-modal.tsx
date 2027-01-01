"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCities,
  useCustomer,
  useStates,
} from "@/features/customers/hooks/use-customers";
import { useInputSources } from "@/features/input-sources/hooks/use-input-sources";
import {
  useLeadOptionChoices,
  useLeadOptionTypeInfo,
} from "@/features/lead-options/hooks/use-lead-options";
import { useShowroomAvailability } from "@/features/showroom-slots/hooks/use-showroom-slots";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import {
  FIELD_LIMITS,
  onlyDigits,
  toEnglishDigits,
} from "@/lib/utils";
import { useLeadCategories, useLeadMutations } from "../hooks/use-leads";
import type { LeadDiscrepancyCustomerPayload } from "../services/lead.service";
import type { Lead, PhoneType } from "../types";

interface DiscrepancyCustomerEditModalProps {
  open: boolean;
  onClose: () => void;
  lead: Lead;
}

interface AdditionalPhoneRow {
  type: PhoneType;
  number: string;
  extension: string;
}

const PHONE_TYPE_OPTIONS = [
  { value: "phone", label: "همراه" },
  { value: "fixed", label: "ثابت" },
] as const;

function formatTimeInput(raw: string) {
  const digits = toEnglishDigits(raw).replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** sady: فرم اصلاح اطلاعات مشتری/رابط و داده‌های Funnel 1 تا 2 پس از تأیید مغایرت */
export function DiscrepancyCustomerEditModal({
  open,
  onClose,
  lead,
}: DiscrepancyCustomerEditModalProps) {
  const { updateDiscrepancyCustomer } = useLeadMutations();
  const { data: customer } = useCustomer(lead.customer_id ?? 0);
  const { data: categories } = useLeadCategories();
  const { data: states } = useStates();
  const { data: inputSourcesData } = useInputSources({ per_page: 100 });
  const { data: availability } = useShowroomAvailability();

  const industryOptions = useLeadOptionChoices("industry");
  const positionOptions = useLeadOptionChoices("organizational_position");
  const orderSizeOptions = useLeadOptionChoices("order_size");
  const purchaseIntentOptions = useLeadOptionChoices("purchase_intent");
  const connectionTypeOptions = useLeadOptionChoices("connection_type");
  const leadTypeOptions = useLeadOptionChoices("lead_type");
  const interactionTypeOptions = useLeadOptionChoices("interaction_type");
  const unitOptions = useLeadOptionChoices("organizational_unit");

  const industryInfo = useLeadOptionTypeInfo("industry");
  const positionInfo = useLeadOptionTypeInfo("organizational_position");
  const orderSizeInfo = useLeadOptionTypeInfo("order_size");
  const purchaseIntentInfo = useLeadOptionTypeInfo("purchase_intent");
  const connectionTypeInfo = useLeadOptionTypeInfo("connection_type");

  // Contact
  const [fullName, setFullName] = useState("");
  const [phoneType, setPhoneType] = useState<PhoneType>("phone");
  const [phone, setPhone] = useState("");
  const [phoneExtension, setPhoneExtension] = useState("");
  const [additionalPhones, setAdditionalPhones] = useState<AdditionalPhoneRow[]>([]);
  const [position, setPosition] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  // Organization + address
  const [tradeName, setTradeName] = useState("");
  const [organizationalUnit, setOrganizationalUnit] = useState("");
  const [industry, setIndustry] = useState("");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [numberOfEmployees, setNumberOfEmployees] = useState("");
  const [organizationEmail, setOrganizationEmail] = useState("");
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [addressDetail, setAddressDetail] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Lead creation info
  const [inputSourceId, setInputSourceId] = useState<number | null>(null);
  const [leadType, setLeadType] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [otherChannelName, setOtherChannelName] = useState("");

  // Funnel 2-1
  const [orderSize, setOrderSize] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState("");
  const [requestCategoryId, setRequestCategoryId] = useState<number | null>(null);
  const [requestTitle, setRequestTitle] = useState("");

  // Funnel 2-2
  const [connectionType, setConnectionType] = useState("");
  const [siteDate, setSiteDate] = useState("");
  const [siteTime, setSiteTime] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [showroomSlotId, setShowroomSlotId] = useState<number | null>(null);

  const [otherValues, setOtherValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: cities } = useCities(stateId ?? undefined);

  // Hydrate lead-side fields on open
  useEffect(() => {
    if (!open || !lead) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFullName(lead.full_name ?? "");
    setPhoneType((lead.phone_type as PhoneType) ?? "phone");
    setPhone(lead.phone ?? "");
    setPhoneExtension(lead.phone_extension ?? "");
    setAdditionalPhones(
      (lead.phones ?? [])
        .filter((p) => !p.is_default)
        .map((p) => ({
          type: p.type,
          number: p.number,
          extension: p.extension ?? "",
        }))
    );
    setOrganizationalUnit(lead.organizational_unit ?? "");
    setPosition(lead.organizational_position ?? "");
    setContactEmail(lead.email ?? "");
    setInputSourceId(lead.input_source?.id ?? null);
    setLeadType(lead.lead_type ?? "");
    setInteractionType(lead.interaction_type ?? "");
    setReferrerName(lead.referrer_name ?? "");
    setReferrerPhone(lead.referrer_phone ?? "");
    setOtherChannelName(lead.other_channel_name ?? "");
    setOrderSize(lead.order_size ?? "");
    setPurchaseIntent(lead.purchase_intent ?? "");
    setRequestCategoryId(lead.request_category?.id ?? null);
    setRequestTitle(lead.request_title ?? "");
    setConnectionType(lead.connection_type ?? "");
    setSiteDate(lead.customer_site_suggested_date ?? "");
    setSiteTime(lead.customer_site_suggested_time ?? "");
    setSiteAddress(lead.customer_site_address ?? "");
    setShowroomSlotId(lead.showroom_slot_id ?? null);
    setOtherValues(lead.other_values ?? {});
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lead?.id]);

  // Hydrate customer-side fields when customer loads
  useEffect(() => {
    if (!open || !customer) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTradeName(customer.trade_name ?? customer.legal_name ?? "");
    setIndustry(customer.industry ?? "");
    setOtherIndustry(
      customer.other_industry ?? customer.other_values?.industry ?? ""
    );
    setNumberOfEmployees(
      customer.number_of_employees != null
        ? String(customer.number_of_employees)
        : ""
    );
    setOrganizationEmail(customer.email ?? "");
    const defaultAddress =
      customer.addresses?.find((a) => a.is_default) ?? customer.addresses?.[0];
    if (defaultAddress) {
      setStateId(defaultAddress.state_id ?? null);
      setCityId(defaultAddress.city_id ?? null);
      setAddressDetail(defaultAddress.address_detail ?? "");
      setPostalCode(defaultAddress.postal_code ?? "");
    } else {
      setStateId(null);
      setCityId(null);
      setAddressDetail("");
      setPostalCode("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, customer?.id]);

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
  const inputSourceOptions = (inputSourcesData?.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));

  const slotOptions = (availability ?? []).flatMap((day) =>
    day.slots
      .filter(
        (slot) =>
          slot.status === "available" ||
          slot.id === lead.showroom_slot_id ||
          slot.id === showroomSlotId
      )
      .map((slot) => ({
        value: slot.id,
        label: `${day.week_day} ${day.date} - ${slot.start_time}`,
      }))
  );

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

  const setOtherValue = (type: string, value: string) =>
    setOtherValues((prev) => ({ ...prev, [type]: value }));

  const buildOtherValues = (): Record<string, string> | null => {
    const out: Record<string, string> = {};
    const put = (key: string, value?: string | null) => {
      if (!value?.trim()) return;
      if (otherInfoByType[key]?.allows_other === false) return;
      out[key] = value.trim();
    };
    if (industry === "other") put("industry", otherIndustry);
    const selected: Record<string, string> = {
      organizational_position: position,
      order_size: orderSize,
      purchase_intent: purchaseIntent,
      connection_type: connectionType,
    };
    Object.entries(selected).forEach(([key, value]) => {
      if (value === "other") put(key, otherValues[key]);
    });
    return Object.keys(out).length ? out : null;
  };

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const validate = () => {
    const next: Record<string, string> = {};
    if (!tradeName.trim()) next.trade_name = "نام شرکت الزامی است";
    if (!organizationalUnit)
      next.organizational_unit = "واحد سازمانی الزامی است";
    if (!fullName.trim()) next.full_name = "نام رابط الزامی است";
    if (!phone.trim()) next.phone = "شماره تماس رابط الزامی است";
    else if (
      phoneType === "phone" &&
      !/^09\d{9}$/.test(phone.trim())
    )
      next.phone = "شماره همراه باید ۱۱ رقم و با ۰۹ شروع شود";
    else if (
      phoneType === "fixed" &&
      !/^0\d{9,10}$/.test(phone.trim())
    )
      next.phone = "تلفن ثابت باید ۱۰ تا ۱۱ رقم و با ۰ شروع شود";
    if (!position) next.organizational_position = "سمت سازمانی الزامی است";
    if (!industry) next.industry = "صنعت الزامی است";
    if (industry === "other" && !otherIndustry.trim())
      next.other_industry = "سایر صنعت الزامی است";
    if (!cityId) next.city_id = "شهر الزامی است";
    if (!addressDetail.trim()) next.address_detail = "آدرس الزامی است";
    if (!orderSize) next.order_size = "اندازه سفارش الزامی است";
    if (!requestTitle.trim()) next.request_title = "عنوان درخواست الزامی است";
    if (connectionType === "showroom" && !showroomSlotId)
      next.showroom_slot_id = "انتخاب بازه زمانی شوروم الزامی است";
    if (connectionType === "customer_site") {
      if (!siteDate.trim()) next.customer_site_suggested_date = "تاریخ پیشنهادی الزامی است";
      if (!siteTime.trim()) next.customer_site_suggested_time = "ساعت پیشنهادی الزامی است";
      if (!siteAddress.trim()) next.customer_site_address = "آدرس مشتری الزامی است";
    }
    additionalPhones.forEach((row, index) => {
      if (!row.number.trim())
        next[`phones.${index}.number`] = "شماره الزامی است";
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const payload: LeadDiscrepancyCustomerPayload = {
      trade_name: tradeName.trim(),
      organizational_unit: organizationalUnit,
      full_name: fullName.trim(),
      phone: phone.trim(),
      phone_type: phoneType,
      phone_extension:
        phoneType === "fixed" ? phoneExtension.trim() || null : null,
      organizational_position: position,
      contact_email: contactEmail.trim() || null,
      phones: additionalPhones.map((p) => ({
        type: p.type,
        number: p.number.trim(),
        extension: p.type === "fixed" ? p.extension.trim() || null : null,
      })),
      industry,
      other_industry: industry === "other" ? otherIndustry.trim() : null,
      number_of_employees: numberOfEmployees.trim()
        ? Number(numberOfEmployees)
        : null,
      organization_email: organizationEmail.trim() || null,
      city_id: cityId ?? 0,
      address_detail: addressDetail.trim(),
      address_name: "آدرس اصلی",
      postal_code: postalCode.trim() || null,
      input_source_id: inputSourceId,
      lead_type: leadType || null,
      interaction_type: interactionType || null,
      referrer_name: referrerName.trim() || null,
      referrer_phone: referrerPhone.trim() || null,
      other_channel_name: otherChannelName.trim() || null,
      other_values: buildOtherValues(),
      order_size: orderSize,
      purchase_intent: purchaseIntent || null,
      request_category_id: requestCategoryId,
      request_title: requestTitle.trim(),
      connection_type: connectionType || null,
      customer_site_suggested_date:
        connectionType === "customer_site" ? siteDate || null : null,
      customer_site_suggested_time:
        connectionType === "customer_site" ? siteTime || null : null,
      customer_site_address:
        connectionType === "customer_site" ? siteAddress.trim() || null : null,
      showroom_slot_id:
        connectionType === "showroom" ? showroomSlotId : null,
    };

    updateDiscrepancyCustomer.mutate(
      { id: lead.id, payload },
      {
        onSuccess: () => {
          toast.success("اطلاعات مشتری اصلاح شد");
          onClose();
        },
        onError: (error) => {
          const fieldErrors = getApiFieldErrors(error);
          if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
          toast.error(getApiErrorMessage(error, "خطا در ذخیره اصلاحات"));
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ویرایش اطلاعات مشتری"
      description="نام حقوقی و نام سازمان قابل ویرایش نیستند."
      size="xl"
    >
      {!customer ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : (
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pl-1">
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2">
            <FormField label="نام شرکت *" error={errors.trade_name}>
              <Input
                value={tradeName}
                onChange={(e) => {
                  setTradeName(e.target.value);
                  clearError("trade_name");
                }}
              />
            </FormField>
            <FormField label="واحد سازمانی *" error={errors.organizational_unit}>
              <Select
                instanceId="discrepancy-organizational-unit"
                placeholder="انتخاب واحد..."
                options={unitOptions}
                value={
                  unitOptions.find((o) => o.value === organizationalUnit) ?? null
                }
                onChange={(opt) => {
                  setOrganizationalUnit(String(opt?.value ?? ""));
                  clearError("organizational_unit");
                }}
              />
            </FormField>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">اطلاعات رابط</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="نام و نام خانوادگی *" error={errors.full_name}>
                <Input
                  value={fullName}
                  disabled
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError("full_name");
                  }}
                />
              </FormField>
              <FormField label="سمت سازمانی *" error={errors.organizational_position}>
                <Select
                  instanceId="discrepancy-position"
                  placeholder="انتخاب کنید..."
                  options={positionOptions}
                  value={positionOptions.find((o) => o.value === position) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setPosition(value);
                    if (value !== "other") setOtherValue("organizational_position", "");
                    clearError("organizational_position");
                  }}
                />
                {position === "other" && (
                  <Input
                    className="mt-2"
                    placeholder="سمت سازمانی (سایر)"
                    value={otherValues.organizational_position ?? ""}
                    onChange={(e) =>
                      setOtherValue("organizational_position", e.target.value)
                    }
                  />
                )}
              </FormField>
              <FormField label="ایمیل رابط" error={errors.contact_email}>
                <Input
                  dir="ltr"
                  value={contactEmail}
                  disabled
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </FormField>
              <FormField label="شماره تماس رابط *" error={errors.phone}>
                <div className="space-y-2">
                  <SegmentedControl
                    options={PHONE_TYPE_OPTIONS}
                    value={phoneType}
                    disabled
                    onChange={(value) => {
                      setPhoneType(value);
                      if (value !== "fixed") setPhoneExtension("");
                    }}
                  />
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={FIELD_LIMITS.landline}
                    disabled
                    value={phone}
                    onChange={(e) => {
                      setPhone(onlyDigits(e.target.value, FIELD_LIMITS.landline));
                      clearError("phone");
                    }}
                  />
                  {phoneType === "fixed" && (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      placeholder="داخلی (اختیاری)"
                      disabled
                      value={phoneExtension}
                      onChange={(e) =>
                        setPhoneExtension(
                          onlyDigits(e.target.value, FIELD_LIMITS.extension)
                        )
                      }
                    />
                  )}
                </div>
              </FormField>
            </div>

            <div className="mt-3 space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-700">شماره‌های تماس اضافی</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled
                  onClick={() =>
                    setAdditionalPhones((rows) => [
                      ...rows,
                      { type: "phone", number: "", extension: "" },
                    ])
                  }
                >
                  افزودن شماره
                </Button>
              </div>
              {additionalPhones.map((row, index) => (
                <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-center">
                  <SegmentedControl
                    options={PHONE_TYPE_OPTIONS}
                    value={row.type}
                    disabled
                    onChange={(value) =>
                      setAdditionalPhones((rows) =>
                        rows.map((r, i) =>
                          i === index
                            ? { ...r, type: value, extension: value === "fixed" ? r.extension : "" }
                            : r
                        )
                      )
                    }
                  />
                  <Input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={row.type === "fixed" ? FIELD_LIMITS.landline : FIELD_LIMITS.mobile}
                    placeholder={row.type === "fixed" ? "شماره ثابت" : "شماره همراه"}
                    disabled
                    value={row.number}
                    onChange={(e) =>
                      setAdditionalPhones((rows) =>
                        rows.map((r, i) =>
                          i === index
                            ? {
                                ...r,
                                number: onlyDigits(
                                  e.target.value,
                                  row.type === "fixed" ? FIELD_LIMITS.landline : FIELD_LIMITS.mobile
                                ),
                              }
                            : r
                        )
                      )
                    }
                  />
                  {row.type === "fixed" ? (
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={FIELD_LIMITS.extension}
                      placeholder="داخلی"
                      disabled
                      value={row.extension}
                      onChange={(e) =>
                        setAdditionalPhones((rows) =>
                          rows.map((r, i) =>
                            i === index
                              ? { ...r, extension: onlyDigits(e.target.value, FIELD_LIMITS.extension) }
                              : r
                          )
                        )
                      }
                    />
                  ) : (
                    <div />
                  )}
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled
                    onClick={() =>
                      setAdditionalPhones((rows) => rows.filter((_, i) => i !== index))
                    }
                  >
                    حذف
                  </Button>
                  {errors[`phones.${index}.number`] && (
                    <p className="text-xs text-red-500 sm:col-span-4">
                      {errors[`phones.${index}.number`]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">اطلاعات سازمان و آدرس</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="حوزه کاری / صنعت *" error={errors.industry}>
                <Select
                  instanceId="discrepancy-industry"
                  placeholder="انتخاب کنید..."
                  options={industryOptions}
                  value={industryOptions.find((o) => o.value === industry) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setIndustry(value);
                    clearError("industry");
                    if (value !== "other") setOtherIndustry("");
                  }}
                />
              </FormField>
              {industry === "other" && (
                <FormField label="سایر صنعت *" error={errors.other_industry}>
                  <Input
                    value={otherIndustry}
                    onChange={(e) => {
                      setOtherIndustry(e.target.value);
                      clearError("other_industry");
                    }}
                  />
                </FormField>
              )}
              <FormField label="تعداد کارکنان" error={errors.number_of_employees}>
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  disabled
                  value={numberOfEmployees}
                  onChange={(e) => setNumberOfEmployees(onlyDigits(e.target.value))}
                />
              </FormField>
              <FormField label="ایمیل سازمانی" error={errors.organization_email}>
                <Input
                  dir="ltr"
                  disabled
                  value={organizationEmail}
                  onChange={(e) => setOrganizationEmail(e.target.value)}
                />
              </FormField>
              <FormField label="استان *">
                <Select
                  instanceId="discrepancy-state"
                  isClearable
                  isDisabled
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
                  instanceId="discrepancy-city"
                  isClearable
                  isDisabled
                  placeholder={stateId ? "انتخاب شهر..." : "ابتدا استان را انتخاب کنید"}
                  options={cityOptions}
                  value={cityOptions.find((o) => o.value === cityId) ?? null}
                  onChange={(opt) => {
                    setCityId(opt?.value ?? null);
                    clearError("city_id");
                  }}
                />
              </FormField>
              <FormField label="کد پستی" error={errors.postal_code}>
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  disabled
                  value={postalCode}
                  onChange={(e) => setPostalCode(onlyDigits(e.target.value, 10))}
                />
              </FormField>
              <FormField label="آدرس *" className="sm:col-span-2" error={errors.address_detail}>
                <Textarea
                  rows={2}
                  disabled
                  value={addressDetail}
                  onChange={(e) => {
                    setAddressDetail(e.target.value);
                    clearError("address_detail");
                  }}
                />
              </FormField>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">اطلاعات ثبت لید</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="کانال ورودی">
                <Select
                  instanceId="discrepancy-input-source"
                  isClearable
                  isDisabled
                  placeholder="انتخاب کانال..."
                  options={inputSourceOptions}
                  value={inputSourceOptions.find((o) => o.value === inputSourceId) ?? null}
                  onChange={(opt) => setInputSourceId(opt?.value ?? null)}
                />
              </FormField>
              <FormField label="نوع لید">
                <Select
                  instanceId="discrepancy-lead-type"
                  isClearable
                  isDisabled
                  placeholder="انتخاب کنید..."
                  options={leadTypeOptions}
                  value={leadTypeOptions.find((o) => o.value === leadType) ?? null}
                  onChange={(opt) => setLeadType(opt?.value ?? "")}
                />
              </FormField>
              <FormField label="نوع تعامل">
                <Select
                  instanceId="discrepancy-interaction-type"
                  isClearable
                  isDisabled
                  placeholder="انتخاب کنید..."
                  options={interactionTypeOptions}
                  value={interactionTypeOptions.find((o) => o.value === interactionType) ?? null}
                  onChange={(opt) => setInteractionType(opt?.value ?? "")}
                />
              </FormField>
              <FormField label="نام معرف">
                <Input value={referrerName} disabled onChange={(e) => setReferrerName(e.target.value)} />
              </FormField>
              <FormField label="تلفن معرف">
                <Input
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={11}
                  disabled
                  value={referrerPhone}
                  onChange={(e) => setReferrerPhone(onlyDigits(e.target.value, 11))}
                />
              </FormField>
              <FormField label="کانال دیگر">
                <Input value={otherChannelName} disabled onChange={(e) => setOtherChannelName(e.target.value)} />
              </FormField>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">اطلاعات Funnel 2-1</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="اندازه سفارش *" error={errors.order_size}>
                <Select
                  instanceId="discrepancy-order-size"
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
                    placeholder="اندازه سفارش (سایر)"
                    value={otherValues.order_size ?? ""}
                    onChange={(e) => setOtherValue("order_size", e.target.value)}
                  />
                )}
              </FormField>
              <FormField label="قصد خرید">
                <Select
                  instanceId="discrepancy-purchase-intent"
                  isClearable
                  placeholder="انتخاب کنید..."
                  options={purchaseIntentOptions}
                  value={purchaseIntentOptions.find((o) => o.value === purchaseIntent) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setPurchaseIntent(value);
                    if (value !== "other") setOtherValue("purchase_intent", "");
                  }}
                />
                {purchaseIntent === "other" && (
                  <Input
                    className="mt-2"
                    placeholder="قصد خرید (سایر)"
                    value={otherValues.purchase_intent ?? ""}
                    onChange={(e) => setOtherValue("purchase_intent", e.target.value)}
                  />
                )}
              </FormField>
              <FormField label="دسته درخواست">
                <Select
                  instanceId="discrepancy-request-category"
                  isClearable
                  isDisabled
                  placeholder="انتخاب دسته..."
                  options={categoryOptions}
                  value={categoryOptions.find((o) => o.value === requestCategoryId) ?? null}
                  onChange={(opt) => setRequestCategoryId(opt?.value ?? null)}
                />
              </FormField>
              <FormField label="عنوان درخواست *" error={errors.request_title}>
                <Input
                  disabled
                  value={requestTitle}
                  onChange={(e) => {
                    setRequestTitle(e.target.value);
                    clearError("request_title");
                  }}
                />
              </FormField>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">اطلاعات Funnel 2-2</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="نوع ارتباط">
                <Select
                  instanceId="discrepancy-connection-type"
                  isClearable
                  isDisabled
                  placeholder="انتخاب کنید..."
                  options={connectionTypeOptions}
                  value={connectionTypeOptions.find((o) => o.value === connectionType) ?? null}
                  onChange={(opt) => {
                    const value = opt?.value ?? "";
                    setConnectionType(value);
                    if (value !== "other") setOtherValue("connection_type", "");
                    if (value !== "showroom") setShowroomSlotId(null);
                  }}
                />
                {connectionType === "other" && (
                  <Input
                    className="mt-2"
                    placeholder="نوع ارتباط (سایر)"
                    value={otherValues.connection_type ?? ""}
                    onChange={(e) => setOtherValue("connection_type", e.target.value)}
                  />
                )}
              </FormField>

              {connectionType === "showroom" && (
                <FormField label="بازه زمانی شوروم *" error={errors.showroom_slot_id}>
                  <Select
                    instanceId="discrepancy-showroom-slot"
                    isClearable
                    isDisabled
                    placeholder="انتخاب بازه زمانی..."
                    options={slotOptions}
                    value={slotOptions.find((o) => o.value === showroomSlotId) ?? null}
                    onChange={(opt) => {
                      setShowroomSlotId(opt?.value ?? null);
                      clearError("showroom_slot_id");
                    }}
                  />
                </FormField>
              )}

              {connectionType === "customer_site" && (
                <>
                  <FormField label="تاریخ پیشنهادی *" error={errors.customer_site_suggested_date}>
                    <DateField value={siteDate} disabled onChange={setSiteDate} />
                  </FormField>
                  <FormField label="ساعت پیشنهادی *" error={errors.customer_site_suggested_time}>
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={5}
                      placeholder="14:30"
                      disabled
                      value={siteTime}
                      onChange={(e) => setSiteTime(formatTimeInput(e.target.value))}
                    />
                  </FormField>
                  <FormField
                    label="آدرس مشتری *"
                    className="sm:col-span-2"
                    error={errors.customer_site_address}
                  >
                    <Textarea
                      rows={2}
                      disabled
                      value={siteAddress}
                      onChange={(e) => setSiteAddress(e.target.value)}
                    />
                  </FormField>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" className="border border-gray-300" onClick={onClose}>
              انصراف
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSubmit}
              disabled={updateDiscrepancyCustomer.isPending}
            >
              {updateDiscrepancyCustomer.isPending ? "در حال ذخیره..." : "ذخیره اصلاحات"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
